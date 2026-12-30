# Event Seat Booking Service: design

Status: awaiting approval. The task brief is the source of truth for the rules (R1 to R10), API and tests (T1 to T5). This document records how we meet them.
Items marked **(call)** were proposed by the AI, not requested by Omar.

## Intent

A take-home task for a full-stack role at Shlenpower Group. Reviewers run it on a clean machine, check R1, R5, R7, R8 and R10 first, and then ask for one rule to be changed live.

**Goals:** correct under concurrency, proven by tests; starts with one `docker compose up`; small enough to explain line by line.
**Non-goals:** payments, email, login, cloud deployment, visual polish.
**Anti-goals:** two sources of truth for seats; clever code that is hard to change live; tests that pass without exercising real concurrency.

## Approaches considered

| | Trade-off |
|---|---|
| **A. Postgres decides everything; workers poll it (picked by Omar, for atomicity)** | One mechanism, transactions, covers R1, R5 and R10. Release can lag expiry by up to about 1 s. |
| B. Postgres plus BullMQ | Precise timing, but commit and enqueue are not atomic, so it still needs a Postgres sweep. |
| C. Redis holds, Postgres bookings | Fastest, but two sources of truth make R1 and R5 hard to prove. |

## Decided by Omar

- Approach A.
- Released seats are reserved for the waitlist when at least one entry is waiting in that section. Otherwise they are free for anyone immediately.

## Structure

npm workspaces **(call)**:

- `apps/api`: NestJS. One image, two entry points: HTTP API and worker.
- `apps/web`: Next.js page.
- Compose: postgres, redis, migrate (one-shot: migrations, then seed), api1, api2, nginx (8080), worker1, worker2, web (3000).
- Postgres and Redis are published on non-default host ports (5433, 6380) to avoid clashes.
- Database access uses `pg` with plain SQL and numbered SQL migration files.

## Data model

- `events`: id (text, `summer-concert`), name, starts_at, timezone.
- `sections`: (event_id, section). Its row is the lock for waitlist allocation.
- `seats`: (event_id, seat_id), section, row, number, status `free | held | releasing | booked`, hold_id. A check constraint requires hold_id exactly when held or booked.
- `holds`: id, event_id, user_id, status, from_waitlist, created_at, expires_at. Partial unique index on (event_id, user_id) where active: this is R2.
- `hold_seats`: which seats a hold had, kept as history.
- `bookings`: id, hold_id (unique), event_id, user_id, created_at.
- `waitlist_entries`: id, seq (join order), event_id, user_id, section, count, status, hold_id (unique). Partial unique index on (event_id, user_id, section) where waiting.
- `idempotency_keys`: (user_id, key), request_hash, status_code, body, created_at.

R1 holds structurally: a seat is one row with one hold_id. `releasing` means "reserved for the waitlist" and is shown to users as `held`.

## Transactions

All use READ COMMITTED. Expiry comparisons use `clock_timestamp()` **after** the lock is obtained. `now()` is frozen at transaction start, so it would be stale after a lock wait.

**Create hold:** lock the requested seat rows in seat_id order; if any is not free, return 409 with the list; insert the hold with `ON CONFLICT DO NOTHING` (no row means ACTIVE_HOLD_EXISTS); mark seats held. An existing active hold is also checked first, so it takes precedence over SEAT_UNAVAILABLE. Failures happen before any seat or hold is written.

**Confirm:** lock the hold row, check owner, status and expiry, insert the booking, mark hold confirmed and seats booked.

**Release (shared by cancel and expiry):** lock the hold row, re-check it is active, set cancelled or expired. If the section has a waiting entry, its seats become `releasing`; otherwise `free`. Decided per section, since a hold can span sections.

**Expiry worker:** take one overdue active hold with `FOR UPDATE SKIP LOCKED`, release it, commit, repeat until none are left. Confirm and expiry lock the same hold row, so exactly one wins (R5).

**Waitlist worker:** `releasing` seats are themselves the job, so there is no separate queue to lose. For a section that has any:
1. Lock the section row with `SKIP LOCKED`, so one worker allocates a section at a time.
2. Lock its `free` and `releasing` seats in seat_id order.
3. Take the earliest waiting entry whose count fits and whose user has no active hold.
4. Create the offer hold, mark the entry offered and its seats held, commit. One offer per transaction, then repeat.
5. If no entry fits, set the `releasing` seats to `free`.

Seats are chosen as consecutive numbers in one row when possible, preferring `releasing` ones, otherwise any in the section.
A crash at any point rolls back that one offer and frees the locks, so another worker redoes it (R10).

**Polling:** each worker ticks every 500 ms **(call)** and drains all available work.
**Deadlocks:** lock order is hold or section row, then seats by id. A deadlock error is retried a few times as a backstop.

## Rate limit (R8)

A sliding window per user in Redis, run as one Lua script using Redis time. Rejected requests do not extend the wait. Retry-After is the time until the oldest counted request leaves the window.
If Redis is down, creating a hold answers 503 rather than skipping the limit **(call)**. Confirm and cancel keep working.

## Idempotency (R9)

The key row is inserted in the same transaction as the work, so a concurrent duplicate waits for the first and then replays it.

- The hash covers method, path and body.
- 201, 200, 404 and 409 responses are stored and replayed. 400, 429 and 5xx are not, so a client can retry them.
- Order for creating a hold: replay lookup, rate limit, validation, transaction. A replay does not use up the rate limit **(call)**.
- Keys older than 24 hours are treated as unused, and the worker deletes them.

## API details beyond the brief (calls)

- `/health` does not need X-User-Id. It answers 503 if a dependency is down.
- Browsers reject non-Latin header values, so an Arabic name cannot be sent raw. The page percent-encodes the name; the API decodes it and applies the 50-character limit afterwards.
- Extra codes: EVENT_NOT_FOUND, ENTRY_NOT_FOUND, ENTRY_NOT_ACTIVE (removing an already offered entry), SERVICE_UNAVAILABLE.
- DELETE on an expired hold answers HOLD_NOT_ACTIVE, the only 409 listed for it.
- `/me` includes `serverTime`, so countdowns are right when the viewer's clock is wrong.
- Responses carry `X-Instance-Id`, so tests can prove both API instances were used.

## Assumptions for the README

- A waitlisted user who already has an active hold is skipped and keeps their place.
- Joining is allowed while seats are free, but offers are made only after a release, as R7 says.
- An offer that expires or is cancelled is not re-queued. The user can join again.
- After expiry, confirm fails immediately, but the seats (and the user's one-hold slot) are freed by the next worker tick.
- If every worker is down, expired and `releasing` seats stay unavailable. This is safe, but needs an alert.

## Web page

- Polls seats and `/me` every second, paused while the tab is hidden. Meets the 2-second rule without connection state.
- Everything in section 5 of the brief, with a small typed dictionary for English and Arabic. Seat ids are wrapped in `dir="ltr"`.
- The event time is formatted with `Intl` in the viewer's timezone and the event's.

## Proof

- **T1, T4, T5** go over HTTP through nginx to the running services, each on its own fresh event, and assert that both instances answered (T1, T4).
- **T2, T3** use a separate database on the same Postgres server, so the compose workers cannot do the work first and hide a failure.
- **T2** sets the expiry a few milliseconds ahead, then runs confirm and two expiry workers together, 50 times. It checks the database each time and reports how often each side won.
- **T3** starts a real worker process that kills itself after the first write of an offer, checks nothing was half-written, then starts two workers and checks for duplicates.
- **T4** counts "accepted" as "not 429", since R2 allows only one active hold.
- Further tests: waitlist order and fit, adjacent seats, free immediately with no waitlist, skip a user with a hold, idempotent 409 replay and 422.
- **Load script** uses a fresh event each run, makes one attempt per user spread over 60 s, and counts double bookings in SQL from booking history, not from seat status. An option shortens the window for a harsher burst.

## Left to the builder

Test framework, file layout inside each app, connection pool sizes, plain styling.

## Other deliverables

DESIGN.md (2 pages at most), README with an honest "Where the AI was wrong", exported AI session, small commits.
