# AI session

The Claude Code session in which this project was built, from the first message to the first push to GitHub.
Made from Claude Code's own session log. Omar's messages and Claude's replies are complete and in order.

What was changed or left out:
- Email addresses and local file paths are replaced, for example with `<email>` or `<project>`.
- Long tool results are shortened, and marked where that happens.
- Claude's internal reasoning, and the texts of installed plugins and system messages, are left out.
- Messages after the first push, about preparing the submission and the interview, are not included.

---

## Omar

I want to work on this job application test task

### Claude

I'll use the brainstorming skill to set the approach, and check the folder for the task brief.

<details><summary>Tool: Skill</summary>

```
{
  "skill": "superpowers:brainstorming"
}
```

</details>

<details><summary>Result</summary>

```
Launching skill: superpowers:brainstorming
```

</details>

<details><summary>Tool: Bash: List project files and saved memory</summary>

```
ls -la; find . -type f -not -path '*/node_modules/*' -not -path '*/.git/*' | head -100; ls -la "$HOME/.claude/projects/<project-id>/memory/"
```

</details>

<details><summary>Result</summary>

```
644  Shlenpower_Group_Seat_Booking_Task.md.html  32.4K
Shlenpower_Group_Seat_Booking_Task.md.html
(empty)
```

</details>

<details><summary>Tool: Bash: Read the task brief and check installed tools</summary>

```
sed -e 's/<style.*<\/style>//' Shlenpower_Group_Seat_Booking_Task.md.html | head -c 34000; echo; echo ---; node -v; npm -v; docker --version; psql --version; git --version
```

</details>

<details><summary>Result</summary>

```
<html><head><meta content="text/html; charset=UTF-8" http-equiv="content-type"></head><body class="c12 doc-content"><h1 class="c17" id="h.t8tky3ylln65"><span class="c15 c18">Practical task: Event Seat Booking Service</span></h1><p class="c6"><span class="c5">Shlenpower Group, Full-Stack Engineer application. Read the whole file before you start.</span></p><h2 class="c9" id="h.26npzs7o8mig"><span class="c7">1. The task in short</span></h2><p class="c6"><span class="c5">Expected time: 6 to 8 hours. Use AI coding tools (Claude Code, Codex, Cursor or others). We expect you to.</span></p><p class="c6"><span class="c5">Everything runs on your own computer with Docker. No paid services, accounts, API keys or third-party APIs are needed.</span></p><p class="c6"><span class="c2">The situation</span></p><p class="c6"><span class="c5">A venue sells seats for one popular event. When sales open, many people try to get the same seats at the same moment.</span></p><ul class="c16 lst-kix_sgtlp4j04mln-0 start"><li class="c3 li-bullet-0"><span class="c5">A person first HOLDS seats. A hold reserves the seats for 10 minutes while the person decides.</span></li><li class="c3 li-bullet-0"><span class="c5">The person then CONFIRMS the hold, which turns it into a BOOKING.</span></li><li class="c3 li-bullet-0"><span class="c5">If the person does not confirm in time, the hold EXPIRES and the seats are released: first to people on the WAITLIST, otherwise back on sale.</span></li></ul><p class="c6"><span class="c2">Your job</span></p><p class="c6"><span class="c5">Build the backend service, the background workers and one web page for this, then prove that the system stays correct when many requests arrive at the same moment.</span></p><p class="c6"><span class="c2">Out of scope</span></p><p class="c6"><span class="c5">Payments, emails, real accounts and login, and cloud deployment.</span></p><p class="c6"><span class="c5">Depth matters more than finishing everything. If something is unclear, make a reasonable assumption and write it in your README. If you skip something, say what and why. Both are part of the test.</span></p><h2 class="c9" id="h.af9377mucwzz"><span class="c7">2. Words we use</span></h2><ul class="c16 lst-kix_mj5ta32lt4r7-0 start"><li class="c3 li-bullet-0"><span class="c5">User: there is no login. Every API request names the user in an X-User-Id header (any non-empty string up to 50 characters). The web page asks for a name and sends it as X-User-Id.</span></li><li class="c3 li-bullet-0"><span class="c5">Event: one event, created by the seed script (see &quot;Setup&quot;). It has a name, a start time and a timezone.</span></li><li class="c3 li-bullet-0"><span class="c5">Seat: one place in the venue. There are 500 seats: sections A to E, rows 1 to 10 in each section, seats 1 to 10 in each row. A seat id looks like B-4-7 (section B, row 4, seat 7).</span></li><li class="c3 li-bullet-0"><span class="c5">Seat status, as users see it: free, held (by someone), booked, or mine (held by me).</span></li><li class="c3 li-bullet-0"><span class="c5">Hold: 1 to 6 seats reserved by one user for 10 minutes. Hold statuses: active, confirmed, expired, cancelled.</span></li><li class="c3 li-bullet-0"><span class="c5">Booking: seats that belong to a user after a confirm. A booking never expires.</span></li><li class="c3 li-bullet-0"><span class="c5">Waitlist entry: a user asks for N seats (1 to 6) in one section. Entry statuses: waiting, offered, cancelled.</span></li><li class="c3 li-bullet-0"><span class="c5">Offer: a hold that a worker creates for a waitlisted user when seats are released. It works like any other hold, with its own 10 minutes.</span></li></ul><h2 class="c9" id="h.4il62sehrr0u"><span class="c7">3. Rules the system must follow</span></h2><ul class="c16 lst-kix_8098kfqeapzc-0 start"><li class="c3 li-bullet-0"><span class="c4">R1.</span><span>&nbsp;A seat belongs to at most one active hold or booking at any moment. No exceptions, under any
[... 16170 more characters left out]
```

</details>

### Claude

I've read the brief. You're building a seat booking service for a Shlenpower Group application: a NestJS API, two workers, one Next.js page in English and Arabic, and proof that it stays correct under load. They check double booking, confirm/expiry races, waitlist, rate limit and crash safety first (R1, R5, R7, R8, R10).

**What affects how we work**
- They read the commit history and this AI session. I'll commit in small steps and keep an honest log of my mistakes for "Where the AI was wrong". Check the transcript for private details before publishing it.
- The interview has you change a rule live, so I'd favour simple code you can explain.
- The folder isn't a git repo yet. Node and Docker are installed.

**A gap in the rules:** R2 allows one active hold per user, but R7 could offer seats to someone who already has one. I'd skip them and keep their place in the queue.

Correct anything I've got wrong. The question that changes the design most is this: **when seats are released, can the public grab them before a worker has checked the waitlist?**

- **Waitlist first (my pick):** the seats stay unavailable until a worker has offered them or put them back on sale, usually well under a second. This matches "first to people on the waitlist", but if all the workers are down, the seats stay locked.
- **Free immediately:** this is simpler and reads R6's "released at once" literally, but a fast clicker can beat someone who has been waiting.

Which do you want? Or if you'd rather I just dive in with my picks, say so.

---

## Omar

waitlist should get priority if there at least one on queue, otherwise free the seat for anyone

### Claude

Got it: if anyone is waiting for that section, released seats stay reserved until a worker has gone through the queue. If nobody is waiting, they're free in the same transaction as the release. If people are waiting but no request fits, the worker puts the seats back on sale, as R7 says.

There are three realistic ways to build it:

| | How it works | Trade-off |
|---|---|---|
| **A. Postgres decides everything (my pick)** | Holding a seat locks its row. Workers poll Postgres about once a second for expired holds and released seats, using `FOR UPDATE SKIP LOCKED` so two workers never take the same job. Redis only does the shared rate limit. | A crash mid-job rolls back and another worker picks it up. Seats can be released up to about a second after expiry, and polling adds a small constant load. |
| **B. Postgres plus BullMQ** | Seat locking is the same, but expiries and offers are Redis jobs. | It uses the queue the brief suggests, and timing is more precise. But saving to Postgres and queuing in Redis can't be one atomic step, so a crash between them loses the job unless a Postgres sweep backs it up. That means building most of A anyway. |
| **C. Redis holds, Postgres bookings** | Seats are claimed in Redis, and only confirmed bookings go to Postgres. | It's the fastest under a huge rush, but two sources of truth make R1 and R5 much harder to prove. |

I recommend **A** because R1, R5 and R10 all rest on one mechanism, database transactions, which is also easiest to explain and change live. B then makes a good "considered and rejected" entry for DESIGN.md. In all three, a confirm after the 10 minutes fails even if no worker has run yet.

**My other calls, unless you object:**
- **Database access:** plain SQL with SQL migration files, so the locking is visible in the code.
- **Live updates:** the page polls every second, which meets the 2-second rule without extra infrastructure.

Which way do you want to go: A, B or C?

---

## Omar

use option A for atomicity

### Claude

A it is. I'll write up the full design, review it myself as the builder would, and then ask for your approval.

<details><summary>Tool: Bash: Write the design document and commit it to a new repository</summary>

```
git config --global user.name; git config --global user.email; git config --global init.defaultBranch
mkdir -p docs/superpowers/specs
cat > docs/superpowers/specs/2026-12-30-seat-booking-design.md <<'EOF'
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
EOF
git init -b main && git add docs && git commit -q -m "Add seat booking design

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" && git log --oneline && git status --short
```

</details>

<details><summary>Result</summary>

```
OmarAlbader
<email>
Initialized empty Git repository in <project>/.git/
warning: in the working copy of 'docs/superpowers/specs/2026-12-30-seat-booking-design.md', LF will be replaced by CRLF the next time Git touches it
970ebd8 Add seat booking design
?? Shlenpower_Group_Seat_Booking_Task.md.html
```

</details>

### Claude

The design is written and committed as the first commit in a new local git repo. It's in `docs/superpowers/specs/2026-12-30-seat-booking-design.md`. I reviewed it myself instead of using a separate reviewer agent.

**It follows your two decisions:** Postgres handles everything atomically, and the waitlist gets priority only when someone is waiting in that section.

**Please check these calls of mine; the first three affect behaviour reviewers will test:**
1. **Rate limit (R8):** repeating a request with the same idempotency key doesn't use up the 10 per minute. If Redis is down, new holds get a 503 instead of skipping the limit.
2. **Skipped waitlist users:** someone who already has an active hold is passed over but keeps their place.
3. **Expired offers:** the user isn't put back in the queue, but they can join again.
4. **Arabic names:** browsers reject Arabic text in headers, so the page encodes the name and the API decodes it.
5. **Crash and race tests (T2, T3):** these use a separate database on the same Postgres server. Otherwise the running workers could finish the job first and hide a bug. T3 kills a real worker process partway through an offer.

**Known limitation:** if every worker is down, expired seats stay locked. That can't cause a double booking, but it goes in the README and the alerts section of DESIGN.md.

**Before you publish:** commits use your global git identity, so your university email will be visible in the public repo. If you'd rather use a GitHub no-reply address, tell me now, while there's only one commit to fix.

I left the company's brief out of the commit. Next I'll write a step-by-step build plan, then start coding.

Do you approve this design, or is there anything you'd change?

---

## Omar

I prefer to make a thoughtful plan first with all points explain in plain text easy for a developer human

<details><summary>Tool: Write: <home>\.claude\plans\8caeba6e-e3b1-4774-bf06-d0eba67f9095-drafts\plan-for-review.md</summary>

```
# Build plan: Event Seat Booking Service

**The core idea:** Postgres is the only place that decides who owns a seat. Every change locks the rows it needs, checks them, and saves in one transaction. Redis only counts requests for the rate limit.

Each step ends with passing checks and at least one commit. The riskiest rules come first and the web page comes later.

1. **Project skeleton.** Create `apps/api` (NestJS, used for both the API and the workers) and `apps/web` (Next.js). Docker Compose starts Postgres, Redis, 2 APIs behind nginx, 2 workers and the page.
   - Done when: `docker compose up` works from a clean state and `/health` answers on port 8080.
2. **Database.** Write plain SQL migrations and a seed that is safe to run twice. A seat is one row with one owner, and a unique index allows only one active hold per user.
   - Done when: Summer Concert exists with 500 free seats, starting at 17:00 UTC (20:00 in Amman).
3. **Hold seats (R1 to R4).** Lock the requested seats in a fixed order to avoid deadlocks. If any is taken, hold nothing and return the list. Expiry time comes from the database clock.
   - Done when: T1 passes. 200 users want one seat, one gets 201 and 199 get 409.
4. **Confirm, cancel and expire (R5, R6).** All three lock the same hold row first, so only one can win. The time is checked after getting the lock, because waiting for it may take us past the expiry.
   - Done when: T2 passes 50 times and we have seen both sides win.
5. **Waitlist (R7, R10).** If someone is waiting in the section, released seats are reserved for the queue; otherwise they are free at once. A worker makes one offer per transaction, choosing adjacent seats when it can. If nobody fits, the seats go back on sale.
   - Users who already have an active hold are skipped but keep their place.
   - Done when: T3 passes. We kill a worker halfway through an offer, restart, and find no duplicates.
6. **Rate limit (R8).** A small Redis script counts each user's hold requests over the last 60 seconds, shared by both APIs. If Redis is down, new holds get a 503.
   - Done when: T4 passes. Of 15 requests, 10 are accepted and 5 get 429 with Retry-After.
7. **Safe retries (R9).** Save the first response in the same transaction as the work, then return it for repeats. The same key with a different body gets 422. Repeats don't use up the rate limit.
   - Done when: T5 passes, including two identical requests sent at the same moment.
8. **Web page.** Build the name field, seat map, hold countdown, waitlist, offers, bookings and a message for every error. It refreshes every second. English and Arabic, with a right-to-left layout and left-to-right seat ids.
   - Done when: I have used every flow in a real browser with two users, in both languages.
9. **Load script.** 1,000 users start within a minute on a fresh event. It prints the five required results and counts double bookings directly in the database.
   - Done when: it reports 0 double bookings, also with a shorter, harsher burst.
10. **Documents.** Write DESIGN.md (2 pages at most) and the README. "Where the AI was wrong" uses real mistakes, noted as they happen.
11. **Final check.** Clone into a new folder and run the app, tests and load script exactly as the README says.

**If time runs short:** cut page polish and extra tests, never steps 3 to 7.

**Your part:** read each step before we move on, since the interview asks you to explain it and change a rule live. You also create the public GitHub repo, check and export the AI session, and submit the form.

**Decide before step 1:** keep your university email on public commits, or switch to a GitHub no-reply address?

```

</details>

<details><summary>Result</summary>

```
File created successfully at: <home>\.claude\plans\8caeba6e-e3b1-4774-bf06-d0eba67f9095-drafts\plan-for-review.md (file state is current in your context — no need to Read it back)
```

</details>

### Claude

The build plan is ready for your comments, with 11 steps in plain language and a "done when" check for each build step; I'll change nothing else until you tell me to start.

---

## Omar

include a simple visual for the structure we will have

<details><summary>Tool: Edit: <home>\.claude\plans\8caeba6e-e3b1-4774-bf06-d0eba67f9095-drafts\plan-for-review.md</summary>

````
- old:
Each step ends with
+ new:
## What runs

```
              Browser
      loads page |  | API calls, refresh every 1 s
         +-------+  +--------+
         v                   v
    web (Next.js)          nginx
       :3000               :8080
                         +---+---+
                         v       v
                       api1     api2 ------> Redis
                         |       |  (both)   rate limit only
                         +---+---+
                             v
                         Postgres
              seats, holds, bookings, waitlist
                             ^
                         +---+---+
                         |       |
                      worker1  worker2
             every 0.5 s: expire holds, make offers

  At startup, "migrate" runs once: create tables, then seed.
```

## How a seat changes

```
  free --hold--> held --confirm--> booked (final)
   ^              |  ^
   |   cancel or expiry
   |              |  |
   +--nobody------+  |
   |  waiting     |  |
   |              v  |
   +--no fit-- releasing --offer--+
               (reserved for the waitlist, shown as held)
```

## Folders

```
apps/api/          NestJS code, shared by the API and the workers
  migrations/      plain SQL files
  src/holds/       hold, confirm, cancel, expire
  src/waitlist/    join, leave, make offers
  src/main.ts      starts an API
  src/worker.ts    starts a worker
  test/            T1 to T5 and extra tests
apps/web/          Next.js page, English and Arabic text
load/              load script
nginx/             proxy settings
docker-compose.yml
README.md, DESIGN.md
```

## Steps

Each step ends with
````

</details>

<details><summary>Result</summary>

```
The file <home>\.claude\plans\8caeba6e-e3b1-4774-bf06-d0eba67f9095-drafts\plan-for-review.md has been updated successfully. (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Tool: Bash: Simplify the seat diagram in the plan and view the result</summary>

````
python - "$HOME/.claude/plans/8caeba6e-e3b1-4774-bf06-d0eba67f9095-drafts/plan-for-review.md" <<'EOF'
import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
a=s.index("  free --hold-->"); b=s.index("```",a)
new='''  free ------ hold ------> held ---- confirm ----> booked (final)

  When a held seat is cancelled or expires:
    nobody waiting in the section  -->  free
    someone is waiting             -->  releasing

  releasing (reserved for the waitlist, users see it as held):
    a waiting request fits         -->  held, as an offer to that user
    no request fits                -->  free
'''
open(p,'w',encoding='utf-8',newline='\n').write(s[:a]+new+s[b:])
EOF
sed -n 1,75p "$HOME/.claude/plans/8caeba6e-e3b1-4774-bf06-d0eba67f9095-drafts/plan-for-review.md"
````

</details>

<details><summary>Result</summary>

````
Python was not found; run without arguments to install from the Microsoft Store, or disable this shortcut from Settings > Apps > Advanced app settings > App execution aliases.
# Build plan: Event Seat Booking Service

**The core idea:** Postgres is the only place that decides who owns a seat. Every change locks the rows it needs, checks them, and saves in one transaction. Redis only counts requests for the rate limit.

## What runs

```
              Browser
      loads page |  | API calls, refresh every 1 s
         +-------+  +--------+
         v                   v
    web (Next.js)          nginx
       :3000               :8080
                         +---+---+
                         v       v
                       api1     api2 ------> Redis
                         |       |  (both)   rate limit only
                         +---+---+
                             v
                         Postgres
              seats, holds, bookings, waitlist
                             ^
                         +---+---+
                         |       |
                      worker1  worker2
             every 0.5 s: expire holds, make offers

  At startup, "migrate" runs once: create tables, then seed.
```

## How a seat changes

```
  free --hold--> held --confirm--> booked (final)
   ^              |  ^
   |   cancel or expiry
   |              |  |
   +--nobody------+  |
   |  waiting     |  |
   |              v  |
   +--no fit-- releasing --offer--+
               (reserved for the waitlist, shown as held)
```

## Folders

```
apps/api/          NestJS code, shared by the API and the workers
  migrations/      plain SQL files
  src/holds/       hold, confirm, cancel, expire
  src/waitlist/    join, leave, make offers
  src/main.ts      starts an API
  src/worker.ts    starts a worker
  test/            T1 to T5 and extra tests
apps/web/          Next.js page, English and Arabic text
load/              load script
nginx/             proxy settings
docker-compose.yml
README.md, DESIGN.md
```

## Steps

Each step ends with passing checks and at least one commit. The riskiest rules come first and the web page comes later.

1. **Project skeleton.** Create `apps/api` (NestJS, used for both the API and the workers) and `apps/web` (Next.js). Docker Compose starts Postgres, Redis, 2 APIs behind nginx, 2 workers and the page.
   - Done when: `docker compose up` works from a clean state and `/health` answers on port 8080.
2. **Database.** Write plain SQL migrations and a seed that is safe to run twice. A seat is one row with one owner, and a unique index allows only one active hold per user.
   - Done when: Summer Concert exists with 500 free seats, starting at 17:00 UTC (20:00 in Amman).
3. **Hold seats (R1 to R4).** Lock the requested seats in a fixed order to avoid deadlocks. If any is taken, hold nothing and return the list. Expiry time comes from the database clock.
   - Done when: T1 passes. 200 users want one seat, one gets 201 and 199 get 409.
4. **Confirm, cancel and expire (R5, R6).** All three lock the same hold row first, so only one can win. The time is checked after getting the lock, because waiting for it may take us past the expiry.
   - Done when: T2 passes 50 times and we have seen both sides win.
5. **Waitlist (R7, R10).** If someone is waiting in the section, released seats are reserved for the queue; otherwise they are free at once. A worker makes one offer per transaction, choosing adjacent seats when it can. If nobody fits, the seats go back on sale.
   - Users who already have an active hold are skipped but keep their place.
````

</details>

### Claude

Python isn't installed here, so I'll make that diagram fix with the Edit tool instead.

<details><summary>Tool: Edit: <home>\.claude\plans\8caeba6e-e3b1-4774-bf06-d0eba67f9095-drafts\plan-for-review.md</summary>

```
- old:
  free --hold--> held --confirm--> booked (final)
   ^              |  ^
   |   cancel or expiry
   |              |  |
   +--nobody------+  |
   |  waiting     |  |
   |              v  |
   +--no fit-- releasing --offer--+
               (reserved for the waitlist, shown as held)

+ new:
  free ------ hold ------> held ---- confirm ----> booked (final)

  When a held seat is cancelled or expires:
    nobody waiting in the section  -->  free
    someone is waiting             -->  releasing

  releasing (reserved for the waitlist, users see it as held):
    a waiting request fits         -->  held, as an offer to that user
    no request fits                -->  free

```

</details>

<details><summary>Result</summary>

```
The file <home>\.claude\plans\8caeba6e-e3b1-4774-bf06-d0eba67f9095-drafts\plan-for-review.md has been updated successfully. (file state is current in your context — no need to Read it back)
```

</details>

### Claude

I added three simple text visuals to the top of the plan: what runs and how it connects, how a seat changes state, and the folder layout.

---

## Omar

Start the plan

### Claude

I'll re-read the plan in case you edited it, and check that the machine is ready.

<details><summary>Tool: Bash: Re-read the plan and check Docker and port availability</summary>

```
cat "$HOME/.claude/plans/8caeba6e-e3b1-4774-bf06-d0eba67f9095-drafts/plan-for-review.md"; echo ----; git log --format='%h %an <%ae> %s'; git status --short; docker info --format '{{.ServerVersion}} {{.OSType}}'; docker compose version; docker ps --format '{{.Names}} {{.Ports}}'; netstat -ano | grep LISTENING | grep -E ':(3000|8080|5433|6380) '
```

</details>

<details><summary>Tool: Skill</summary>

```
{
  "skill": "superpowers:executing-plans"
}
```

</details>

<details><summary>Result</summary>

````
Exit code 1
# Build plan: Event Seat Booking Service

**The core idea:** Postgres is the only place that decides who owns a seat. Every change locks the rows it needs, checks them, and saves in one transaction. Redis only counts requests for the rate limit.

## What runs

```
              Browser
      loads page |  | API calls, refresh every 1 s
         +-------+  +--------+
         v                   v
    web (Next.js)          nginx
       :3000               :8080
                         +---+---+
                         v       v
                       api1     api2 ------> Redis
                         |       |  (both)   rate limit only
                         +---+---+
                             v
                         Postgres
              seats, holds, bookings, waitlist
                             ^
                         +---+---+
                         |       |
                      worker1  worker2
             every 0.5 s: expire holds, make offers

  At startup, "migrate" runs once: create tables, then seed.
```

## How a seat changes

```
  free ------ hold ------> held ---- confirm ----> booked (final)

  When a held seat is cancelled or expires:
    nobody waiting in the section  -->  free
    someone is waiting             -->  releasing

  releasing (reserved for the waitlist, users see it as held):
    a waiting request fits         -->  held, as an offer to that user
    no request fits                -->  free
```

## Folders

```
apps/api/          NestJS code, shared by the API and the workers
  migrations/      plain SQL files
  src/holds/       hold, confirm, cancel, expire
  src/waitlist/    join, leave, make offers
  src/main.ts      starts an API
  src/worker.ts    starts a worker
  test/            T1 to T5 and extra tests
apps/web/          Next.js page, English and Arabic text
load/              load script
nginx/             proxy settings
docker-compose.yml
README.md, DESIGN.md
```

## Steps

Each step ends with passing checks and at least one commit. The riskiest rules come first and the web page comes later.

1. **Project skeleton.** Create `apps/api` (NestJS, used for both the API and the workers) and `apps/web` (Next.js). Docker Compose starts Postgres, Redis, 2 APIs behind nginx, 2 workers and the page.
   - Done when: `docker compose up` works from a clean state and `/health` answers on port 8080.
2. **Database.** Write plain SQL migrations and a seed that is safe to run twice. A seat is one row with one owner, and a unique index allows only one active hold per user.
   - Done when: Summer Concert exists with 500 free seats, starting at 17:00 UTC (20:00 in Amman).
3. **Hold seats (R1 to R4).** Lock the requested seats in a fixed order to avoid deadlocks. If any is taken, hold nothing and return the list. Expiry time comes from the database clock.
   - Done when: T1 passes. 200 users want one seat, one gets 201 and 199 get 409.
4. **Confirm, cancel and expire (R5, R6).** All three lock the same hold row first, so only one can win. The time is checked after getting the lock, because waiting for it may take us past the expiry.
   - Done when: T2 passes 50 times and we have seen both sides win.
5. **Waitlist (R7, R10).** If someone is waiting in the section, released seats are reserved for the queue; otherwise they are free at once. A worker makes one offer per transaction, choosing adjacent seats when it can. If nobody fits, the seats go back on sale.
   - Users who already have an active hold are skipped but keep their place.
   - Done when: T3 passes. We kill a worker halfway through an offer, restart, and find no duplicates.
6. **Rate limit (R8).** A small Redis script counts each user's hold requests over the last 60 seconds, shared by both APIs. If Redis is down, new holds get a 503.
   - Done when: T4 passes. Of 15 requests, 10 are accepted and 5 get 429 with Retry-After.
7. **Safe retries (R9).** Save the first response in the same transaction as the work, then
[... 1567 more characters left out]
````

</details>

<details><summary>Result</summary>

```
Launching skill: superpowers:executing-plans
```

</details>

<details><summary>Tool: Bash: Create a work branch and look up current package versions</summary>

```
git checkout -q -b build/seat-booking
for p in @nestjs/core @nestjs/cli @nestjs/platform-express next react typescript pg ioredis jest ts-jest @types/node @types/pg @types/react @types/jest @types/express tsx rxjs reflect-metadata; do echo "$p $(npm view $p version 2>/dev/null)"; done
npm view ts-jest peerDependencies; npm view @nestjs/core engines
docker images --format '{{.Repository}}:{{.Tag}}' | grep -E 'node|postgres|redis|nginx'
```

</details>

<details><summary>Result</summary>

```
@nestjs/core 12.8.0
@nestjs/cli 12.1.0
@nestjs/platform-express 12.8.0
next 16.5.3
react 19.3.1
typescript 7.1.2
pg 8.23.1
ioredis 6.2.0
jest 30.5.2
ts-jest 29.4.16
@types/node 26.6.12
@types/pg 8.23.1
@types/react 19.3.4
@types/jest 30.0.0
@types/express 5.0.6
tsx 4.23.18
rxjs 7.8.2
reflect-metadata 0.2.2
{
  jest: '^29.0.0 || ^30.0.0',
  'jest-util': '^29.0.0 || ^30.0.0',
  'babel-jest': '^29.0.0 || ^30.0.0',
  typescript: '>=4.3 <7',
  '@babel/core': '>=7.0.0-beta.0 <9',
  '@jest/types': '^29.0.0 || ^30.0.0',
  '@jest/transform': '^29.0.0 || ^30.0.0'
}
{ node: '>= 20' }
node:22-slim
postgres:18.6
```

</details>

### Claude

Worth checking before choosing the test setup: ts-jest doesn't support TypeScript 7, and Nest 12 may ship as ES modules only.

<details><summary>Tool: Bash: Look up module formats and compatibility in parallel</summary>

```
d=$(mktemp -d); q(){ npm view "$@" >"$d/$(echo "$*" | tr -c 'a-zA-Z0-9\n' _)" 2>&1; }
q @nestjs/core type exports main peerDependencies &
q @nestjs/common type peerDependencies &
q @nestjs/cli dependencies &
q typescript@6 version &
q vitest version peerDependencies engines &
q next peerDependencies engines &
q unplugin-swc version &
q @swc/core version &
wait; for f in "$d"/*; do echo "== $(basename $f)"; tail -40 "$f"; done
sed -n 1,5p Shlenpower_Group_Seat_Booking_Task.md.html >/dev/null; git status --short
```

</details>

<details><summary>Tool: Bash: Download the base container images in parallel in the background</summary>

```
(docker pull -q postgres:18.6-alpine & docker pull -q redis:8-alpine & docker pull -q nginx:1.29-alpine & docker pull -q node:22-alpine & wait)
```

</details>

<details><summary>Result</summary>

```
== _nestjs_cli_dependencies
{
  ora: '9.4.1',
  ansis: '4.5.0',
  chokidar: '5.0.0',
  commander: '15.1.0',
  minimatch: '11.0.10',
  'cli-table3': '0.6.5',
  'node-emoji': '2.2.0',
  typescript: '~6.0.2',
  'jsonc-parser': '3.3.1',
  'tsconfig-paths': '4.2.0',
  '@inquirer/prompts': '8.8.2',
  '@nestjs/schematics': '^12.0.13',
  '@angular-devkit/core': '22.2.7',
  '@angular-devkit/schematics': '22.2.7',
  '@angular-devkit/schematics-cli': '22.2.7'
}
== _nestjs_common_type_peerDependencies
type = 'module'
peerDependencies = {
  rxjs: '^7.1.0',
  'class-validator': '>=0.13.2',
  'reflect-metadata': '^0.1.12 || ^0.2.0',
  'class-transformer': '>=0.4.1'
}
== _nestjs_core_type_exports_main_peerDependencies
type = 'module'
exports = {
  '.': './index.js',
  './*': './*.js',
  './*.js': './*.js',
  './internal': './internal.js',
  './package.json': './package.json'
}
main = './index.js'
peerDependencies = {
  rxjs: '^7.1.0',
  '@nestjs/common': '^12.0.0',
  'reflect-metadata': '^0.1.12 || ^0.2.0',
  '@nestjs/websockets': '^12.0.0',
  '@nestjs/microservices': '^12.0.0',
  '@nestjs/platform-express': '^12.0.0'
}
== _swc_core_version
1.16.32
== next_peerDependencies_engines
peerDependencies = {
  sass: '^1.3.0',
  react: '^18.2.0 || 19.0.0-rc-de68d2f4-20241204 || ^19.0.0',
  'react-dom': '^18.2.0 || 19.0.0-rc-de68d2f4-20241204 || ^19.0.0',
  '@playwright/test': '^1.51.1',
  '@opentelemetry/api': '^1.1.0',
  'babel-plugin-react-compiler': '*'
}
engines = { node: '>=20.9.0' }
== typescript_6_version
typescript@6.0.2 '6.0.2'
typescript@6.0.3 '6.0.3'
== unplugin_swc_version
2.0.0
== vitest_version_peerDependencies_engines
version = '5.1.2'
peerDependencies = {
  vite: '^6.4.0 || ^7.0.0 || ^8.0.0',
  jsdom: '*',
  'happy-dom': '*',
  '@vitest/ui': '5.1.2',
  '@types/node': '^22.0.0 || >=24.0.0',
  '@edge-runtime/vm': '*',
  '@opentelemetry/api': '^1.9.0',
  '@vitest/coverage-v8': '5.1.2',
  '@vitest/browser-preview': '5.1.2',
  '@vitest/coverage-istanbul': '5.1.2',
  '@vitest/browser-playwright': '5.1.2',
  '@vitest/browser-webdriverio': '^5.0.0-beta.5 || >=5.0.0'
}
engines = { node: '^22.12.0 || ^24.0.0 || >=26.0.0' }
?? Shlenpower_Group_Seat_Booking_Task.md.html
```

</details>

<details><summary>Result</summary>

```
Command running in background with ID: bg453ctac. Output is being written to: <home>\AppData\Local\Temp\claude\90584010b746e012\8caeba6e-e3b1-4774-bf06-d0eba67f9095\tasks\bg453ctac.output. You will be notified when it completes — do not poll that file or sleep while waiting. Read the file only if the user asks for progress, or if you need a line it prints before you can go on, such as a server's ready line or port.
```

</details>

### Claude

Nest 12 is ES modules only and its CLI uses TypeScript 6, so I'll use Vitest and TypeScript 6.0.3, not Jest and 7.1. Now step 1.

<details><summary>Tool: Bash: Create the project skeleton, install packages and typecheck</summary>

```
mkdir -p apps/api/{src/common,src/holds,src/waitlist,src/events,migrations,test} apps/web/{app,lib} load nginx
cat > .gitignore <<'EOF'
node_modules/
dist/
.next/
*.tsbuildinfo
next-env.d.ts
.env
.superpowers/
EOF
cat > .gitattributes <<'EOF'
* text=auto eol=lf
EOF
cat > .dockerignore <<'EOF'
**/node_modules
**/dist
**/.next
.git
docs
EOF
cat > package.json <<'EOF'
{
  "name": "seat-booking",
  "private": true,
  "workspaces": ["apps/*", "load"],
  "engines": { "node": ">=22.12" },
  "scripts": {
    "test": "npm test -w apps/api",
    "typecheck": "npm run typecheck -w apps/api && npm run typecheck -w apps/web",
    "load": "npm start -w load --"
  }
}
EOF
cat > apps/api/package.json <<'EOF'
{
  "name": "@seat-booking/api",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "tsc -p tsconfig.build.json",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  },
  "dependencies": {
    "@nestjs/common": "^12.8.0",
    "@nestjs/core": "^12.8.0",
    "@nestjs/platform-express": "^12.8.0",
    "ioredis": "^6.2.0",
    "pg": "^8.23.1",
    "reflect-metadata": "^0.2.2",
    "rxjs": "^7.8.2"
  },
  "devDependencies": {
    "@types/express": "^5.0.6",
    "@types/node": "^22.0.0",
    "@types/pg": "^8.20.0",
    "tsx": "^4.23.0",
    "typescript": "~6.0.3",
    "vitest": "^5.1.2"
  }
}
EOF
cat > apps/api/tsconfig.json <<'EOF'
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "skipLibCheck": true,
    "types": ["node"],
    "rootDir": ".",
    "outDir": "dist"
  },
  "include": ["src", "test"]
}
EOF
cat > apps/api/tsconfig.build.json <<'EOF'
{
  "extends": "./tsconfig.json",
  "compilerOptions": { "rootDir": "src" },
  "include": ["src"]
}
EOF
cat > apps/api/Dockerfile <<'EOF'
FROM node:22-alpine AS build
WORKDIR /repo
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY load/package.json load/
RUN npm ci -w apps/api --include-workspace-root=false
COPY apps/api apps/api
RUN npm run build -w apps/api && npm prune --omit=dev -w apps/api

FROM node:22-alpine
WORKDIR /repo
ENV NODE_ENV=production
COPY --from=build /repo/node_modules node_modules
COPY --from=build /repo/apps/api/package.json apps/api/
COPY --from=build /repo/apps/api/dist apps/api/dist
COPY --from=build /repo/apps/api/migrations apps/api/migrations
WORKDIR /repo/apps/api
USER node
CMD ["node", "dist/main.js"]
EOF
cat > apps/api/src/common/config.ts <<'EOF'
export const config = {
  databaseUrl: process.env.DATABASE_URL ?? 'postgres://app:app@localhost:5433/seats',
  redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6380',
  port: Number(process.env.PORT ?? 3001),
  instanceId: process.env.INSTANCE_ID ?? 'local',
  poolSize: Number(process.env.DB_POOL_SIZE ?? 20),
};
EOF
cat > apps/api/src/common/db.ts <<'EOF'
import { Injectable, OnApplicationShutdown } from '@nestjs/common';
import pg from 'pg';
import { config } from './config.js';

export type Tx = pg.PoolClient;

const DEADLOCK_DETECTED = '40P01';
const MAX_ATTEMPTS = 3;

@Injectable()
export class Db implements OnApplicationShutdown {
  readonly pool: pg.Pool;

  constructor() {
    this.pool = Db.createPool(config.databaseUrl, config.poolSize);
  }

  static createPool(connectionString: string, max: number): pg.Pool {
    const pool = new pg.Pool({ connectionString, max, connectionTimeoutMillis: 10_000 });
    // Without a listener, a dropped idle connection would crash the process.
    pool.on('error', (error) => console.error('Idle database connection failed:', error.message));
    return pool;
  }

  /**
   * Runs `work` in one READ COMMITTED transaction: all of it is saved, or none.
   * Locks are always taken in the same order, so deadlocks are not expected.
   * If one happens anyway, Postgres has rolled us back and it is safe to retry.
   */
  async transaction<T>(work: (tx: Tx) => Promise<T>): Promise<T> {
    for (let attempt = 1; ; attempt++) {
      const tx = await this.pool.connect();
      let broken: Error | undefined;
      try {
        await tx.query('BEGIN');
        const result = await work(tx);
        await tx.query('COMMIT');
        return result;
      } catch (error) {
        await tx.query('ROLLBACK').catch((e: Error) => (broken = e));
        const isDeadlock = (error as { code?: string }).code === DEADLOCK_DETECTED;
        if (!isDeadlock || attempt === MAX_ATTEMPTS) throw error;
      } finally {
        // A connection that could not roll back must not go back in the pool.
        tx.release(broken);
      }
    }
  }

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}
EOF
cat > apps/api/src/common/redis.ts <<'EOF'
import { Injectable, OnApplicationShutdown } from '@nestjs/common';
import { Redis } from 'ioredis';
import { config } from './config.js';

@Injectable()
export class RedisClient implements OnApplicationShutdown {
  // Fail fast when Redis is down, so requests do not hang.
  readonly client = new Redis(config.redisUrl, {
    enableOfflineQueue: false,
    maxRetriesPerRequest: 1,
    commandTimeout: 2_000,
  });

  constructor() {
    this.client.on('error', (error: Error) => console.error('Redis:', error.message));
  }

  onApplicationShutdown(): void {
    this.client.disconnect();
  }
}
EOF
cat > apps/api/src/common/errors.ts <<'EOF'
import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import type { Response } from 'express';

const STATUS = {
  INVALID_REQUEST: 400,
  NOT_FOUND: 404,
  EVENT_NOT_FOUND: 404,
  HOLD_NOT_FOUND: 404,
  ENTRY_NOT_FOUND: 404,
  SEAT_UNAVAILABLE: 409,
  ACTIVE_HOLD_EXISTS: 409,
  HOLD_EXPIRED: 409,
  HOLD_NOT_ACTIVE: 409,
  ALREADY_ON_WAITLIST: 409,
  ENTRY_NOT_ACTIVE: 409,
  IDEMPOTENCY_KEY_REUSED: 422,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

export type ErrorCode = keyof typeof STATUS;

export class ApiError extends Error {
  readonly status: number;

  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly details: Record<string, unknown> = {},
    readonly headers: Record<string, string> = {},
  ) {
    super(message);
    this.status = STATUS[code];
  }

  get body() {
    return { error: { code: this.code, message: this.message, ...this.details } };
  }
}

@Catch()
export class ErrorFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const error = toApiError(exception);
    host.switchToHttp().getResponse<Response>().status(error.status).set(error.headers).json(error.body);
  }
}

function toApiError(exception: unknown): ApiError {
  if (exception instanceof ApiError) return exception;
  // Raised by Nest itself: unknown routes and unreadable JSON.
  if (exception instanceof HttpException && exception.getStatus() < 500) {
    return new ApiError(exception.getStatus() === 404 ? 'NOT_FOUND' : 'INVALID_REQUEST', exception.message);
  }
  console.error(exception);
  return new ApiError('INTERNAL_ERROR', 'Something went wrong');
}
EOF
cat > apps/api/src/health.controller.ts <<'EOF'
import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { Db } from './common/db.js';
import { RedisClient } from './common/redis.js';

@Controller('health')
export class HealthController {
  constructor(
    private readonly db: Db,
    private readonly redis: RedisClient,
  ) {}

  @Get()
  async health(@Res({ passthrough: true }) response: Response) {
    const [database, redis] = await Promise.all([
      isUp(this.db.pool.query('SELECT 1')),
      isUp(this.redis.client.ping()),
    ]);
    const ok = database === 'up' && redis === 'up';
    response.status(ok ? 200 : 503);
    return { status: ok ? 'ok' : 'degraded', database, redis };
  }
}

async function isUp(check: Promise<unknown>): Promise<'up' | 'down'> {
  return check.then(() => 'up' as const, () => 'down' as const);
}
EOF
cat > apps/api/src/app.module.ts <<'EOF'
import { Module } from '@nestjs/common';
import { Db } from './common/db.js';
import { RedisClient } from './common/redis.js';
import { HealthController } from './health.controller.js';

@Module({
  controllers: [HealthController],
  providers: [Db, RedisClient],
})
export class AppModule {}
EOF
cat > apps/api/src/main.ts <<'EOF'
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module.js';
import { config } from './common/config.js';
import { ErrorFilter } from './common/errors.js';

const app = await NestFactory.create(AppModule, { logger: ['error', 'warn'] });
app.enableShutdownHooks();
app.enableCors({ exposedHeaders: ['Retry-After', 'X-Instance-Id'] });
app.useGlobalFilters(new ErrorFilter());
app.use((_request: Request, response: Response, next: NextFunction) => {
  response.setHeader('X-Instance-Id', config.instanceId);
  next();
});
await app.listen(config.port);
console.log(`API ${config.instanceId} is listening on port ${config.port}`);
EOF
cat > apps/api/src/worker.module.ts <<'EOF'
import { Module } from '@nestjs/common';
import { Db } from './common/db.js';

@Module({ providers: [Db] })
export class WorkerModule {}
EOF
cat > apps/api/src/worker.ts <<'EOF'
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { config } from './common/config.js';
import { WorkerModule } from './worker.module.js';

const POLL_INTERVAL_MS = 500;

const app = await NestFactory.createApplicationContext(WorkerModule, { logger: ['error', 'warn'] });
app.enableShutdownHooks();
console.log(`Worker ${config.instanceId} started`);
setInterval(() => {}, POLL_INTERVAL_MS);
EOF
cat > nginx/nginx.conf <<'EOF'
events { worker_connections 4096; }

http {
  access_log off;

  # Round robin: requests alternate between the two API instances.
  upstream api {
    server api1:3001;
    server api2:3001;
    keepalive 64;
  }

  server {
    listen 80;
    location / {
      proxy_pass http://api;
      proxy_http_version 1.1;
      proxy_set_header Connection "";
      proxy_set_header Host $host;
    }
  }
}
EOF
cat > docker-compose.yml <<'EOF'
name: seat-booking

x-api: &api
  image: seat-booking-api
  build: { context: ., dockerfile: apps/api/Dockerfile }
  restart: unless-stopped
  depends_on:
    postgres: { condition: service_healthy }
    redis: { condition: service_healthy }

x-api-env: &api-env
  DATABASE_URL: postgres://app:app@postgres:5432/seats
  REDIS_URL: redis://redis:6379

x-api-health: &api-health
  test: ["CMD", "wget", "-qO-", "http://127.0.0.1:3001/health"]
  interval: 2s
  timeout: 3s
  retries: 30

services:
  postgres:
    image: postgres:18.6-alpine
    environment: { POSTGRES_USER: app, POSTGRES_PASSWORD: app, POSTGRES_DB: seats }
    command: ["postgres", "-c", "max_connections=200"]
    ports: ["5433:5432"]
    volumes: ["pgdata:/var/lib/postgresql"]
    healthcheck:
      # -h: the image runs a temporary socket-only server during its first setup.
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "app", "-d", "seats"]
      interval: 1s
      retries: 60

  redis:
    image: redis:8-alpine
    ports: ["6380:6379"]
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 1s
      retries: 30

  api1:
    <<: *api
    environment: { <<: *api-env, INSTANCE_ID: api1 }
    healthcheck: *api-health

  api2:
    <<: *api
    environment: { <<: *api-env, INSTANCE_ID: api2 }
    healthcheck: *api-health

  worker1:
    <<: *api
    command: ["node", "dist/worker.js"]
    environment: { <<: *api-env, INSTANCE_ID: worker1 }

  worker2:
    <<: *api
    command: ["node", "dist/worker.js"]
    environment: { <<: *api-env, INSTANCE_ID: worker2 }

  nginx:
    image: nginx:1.29-alpine
    ports: ["8080:80"]
    volumes: ["./nginx/nginx.conf:/etc/nginx/nginx.conf:ro"]
    depends_on:
      api1: { condition: service_healthy }
      api2: { condition: service_healthy }

  web:
    build: { context: ., dockerfile: apps/web/Dockerfile }
    ports: ["3000:3000"]
    restart: unless-stopped

volumes:
  pgdata:
EOF
cat > apps/web/package.json <<'EOF'
{
  "name": "@seat-booking/web",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "next": "^16.5.3",
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  },
  "devDependencies": {
    "@types/node": "^22.0.0",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.0.0",
    "typescript": "~6.0.3"
  }
}
EOF
cat > apps/web/tsconfig.json <<'EOF'
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "ES2023"],
    "module": "esnext",
    "moduleResolution": "bundler",
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "isolatedModules": true,
    "resolveJsonModule": true,
    "skipLibCheck": true,
    "incremental": true,
    "jsx": "react-jsx",
    "plugins": [{ "name": "next" }]
  },
  "include": ["**/*.ts", "**/*.tsx", ".next/types/**/*.ts", ".next/dev/types/**/*.ts"],
  "exclude": ["node_modules"]
}
EOF
cat > apps/web/next.config.ts <<'EOF'
import path from 'node:path';
import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: path.join(__dirname, '../..'),
};
export default config;
EOF
cat > apps/web/Dockerfile <<'EOF'
FROM node:22-alpine AS build
WORKDIR /repo
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY load/package.json load/
RUN npm ci -w apps/web --include-workspace-root=false
COPY apps/web apps/web
RUN npm run build -w apps/web

FROM node:22-alpine
WORKDIR /repo
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build /repo/apps/web/.next/standalone ./
COPY --from=build /repo/apps/web/.next/static apps/web/.next/static
USER node
CMD ["node", "apps/web/server.js"]
EOF
cat > apps/web/app/layout.tsx <<'EOF'
import type { ReactNode } from 'react';

export const metadata = { title: 'Seat booking' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
EOF
cat > apps/web/app/page.tsx <<'EOF'
export default function Page() {
  return <main>Seat booking</main>;
}
EOF
cat > load/package.json <<'EOF'
{
  "name": "@seat-booking/load",
  "private": true,
  "type": "module",
  "scripts": { "start": "tsx load.ts" },
  "dependencies": { "pg": "^8.23.1", "tsx": "^4.23.0" }
}
EOF
npm install --no-audit --no-fund 2>&1 | tail -8 && npm run typecheck 2>&1 | tail -20
```

</details>

<details><summary>Result</summary>

```
added 192 packages in 33s
npm warn install-scripts 1 package has install scripts not yet covered by allowScripts:
npm warn install-scripts   esbuild@0.28.2 (postinstall: node install.js)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.

> typecheck
> npm run typecheck -w apps/api && npm run typecheck -w apps/web


> typecheck
> tsc --noEmit


> typecheck
> tsc --noEmit
```

</details>

### Claude

Everything typechecks. Next, a clean start with the images built from scratch.

<details><summary>Tool: Bash: Build and start all services, then check health through the proxy</summary>

```
time docker compose up -d --build --quiet-pull 2>&1 | tail -30; docker compose ps --format '{{.Name}} {{.Status}}'; for i in 1 2 3 4; do curl -s -D - localhost:8080/health | grep -iE 'HTTP|instance|status'; echo; done; curl -s localhost:3000 | head -c 200; echo; docker compose logs worker1 worker2 api1 | tail
```

</details>

<details><summary>Result</summary>

```
Container seat-booking-api2-1 Created
 Container seat-booking-worker2-1 Created
 Container seat-booking-api1-1 Created
 Container seat-booking-nginx-1 Creating
 Container seat-booking-worker1-1 Created
 Container seat-booking-nginx-1 Created
 Container seat-booking-postgres-1 Starting
 Container seat-booking-web-1 Starting
 Container seat-booking-redis-1 Starting
 Container seat-booking-postgres-1 Started
 Container seat-booking-postgres-1 Waiting
 Container seat-booking-web-1 Started
 Container seat-booking-redis-1 Started
 Container seat-booking-redis-1 Waiting
 Container seat-booking-redis-1 Healthy
 Container seat-booking-postgres-1 Healthy
 Container seat-booking-worker2-1 Starting
 Container seat-booking-api1-1 Starting
 Container seat-booking-worker1-1 Starting
 Container seat-booking-api2-1 Starting
 Container seat-booking-worker2-1 Started
 Container seat-booking-api1-1 Started
 Container seat-booking-api1-1 Waiting
 Container seat-booking-worker1-1 Started
 Container seat-booking-api2-1 Started
 Container seat-booking-api2-1 Waiting
 Container seat-booking-api1-1 Healthy
 Container seat-booking-api2-1 Healthy
 Container seat-booking-nginx-1 Starting
 Container seat-booking-nginx-1 Started

real	0m33.017s
user	0m0.075s
sys	0m0.107s
seat-booking-api1-1 Up 3 seconds (healthy)
seat-booking-api2-1 Up 3 seconds (healthy)
seat-booking-nginx-1 Up Less than a second
seat-booking-postgres-1 Up 6 seconds (healthy)
seat-booking-redis-1 Up 6 seconds (healthy)
seat-booking-web-1 Up 6 seconds
seat-booking-worker1-1 Up 3 seconds
seat-booking-worker2-1 Up 3 seconds
HTTP/1.1 200 OK
Access-Control-Expose-Headers: Retry-After,X-Instance-Id
X-Instance-Id: api1
{"status":"ok","database":"up","redis":"up"}

HTTP/1.1 200 OK
Access-Control-Expose-Headers: Retry-After,X-Instance-Id
X-Instance-Id: api2
{"status":"ok","database":"up","redis":"up"}

HTTP/1.1 200 OK
Access-Control-Expose-Headers: Retry-After,X-Instance-Id
X-Instance-Id: api1
{"status":"ok","database":"up","redis":"up"}

HTTP/1.1 200 OK
Access-Control-Expose-Headers: Retry-After,X-Instance-Id
X-Instance-Id: api2
{"status":"ok","database":"up","redis":"up"}

<!DOCTYPE html><html lang="en"><head><meta charSet="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><link rel="preload" as="script" fetchPriority="low" href="/_next/static
api1-1     | API api1 is listening on port 3001
worker2-1  | Worker worker2 started
worker1-1  | Worker worker1 started
```

</details>

### Claude

Step 1 works: a full clean build and start takes 33 s, and both API instances answer in turn. From now on I'll rebuild only the image that changed. Next is step 2, the database.

<details><summary>Tool: Bash: Commit step 1, add migrations and seed, run them twice and check the data</summary>

```
git add -A . ':!Shlenpower_Group_Seat_Booking_Task.md.html' && git commit -q -m "Add project skeleton with two APIs, two workers, proxy and page

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
cat > apps/api/migrations/001_schema.sql <<'EOF'
CREATE TABLE events (
  id        text PRIMARY KEY,
  name      text NOT NULL,
  starts_at timestamptz NOT NULL,
  timezone  text NOT NULL
);

-- One row per section. Workers lock it, so only one allocates a section at a time.
CREATE TABLE sections (
  event_id text NOT NULL REFERENCES events,
  section  text NOT NULL,
  PRIMARY KEY (event_id, section)
);

CREATE TABLE holds (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id      text NOT NULL REFERENCES events,
  user_id       text NOT NULL,
  status        text NOT NULL DEFAULT 'active'
                CHECK (status IN ('active', 'confirmed', 'expired', 'cancelled')),
  from_waitlist boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL,
  expires_at    timestamptz NOT NULL
);
-- R2: a user has at most one active hold per event.
CREATE UNIQUE INDEX one_active_hold_per_user ON holds (event_id, user_id) WHERE status = 'active';
CREATE INDEX active_holds_by_expiry ON holds (expires_at) WHERE status = 'active';

-- R1: a seat is one row with one hold_id, so it cannot have two owners.
-- 'releasing' means reserved for the waitlist until a worker has checked it.
CREATE TABLE seats (
  event_id text NOT NULL,
  seat_id  text NOT NULL,
  section  text NOT NULL,
  row      int  NOT NULL,
  number   int  NOT NULL,
  status   text NOT NULL DEFAULT 'free'
           CHECK (status IN ('free', 'held', 'releasing', 'booked')),
  hold_id  uuid REFERENCES holds,
  PRIMARY KEY (event_id, seat_id),
  FOREIGN KEY (event_id, section) REFERENCES sections,
  CHECK ((status IN ('held', 'booked')) = (hold_id IS NOT NULL))
);
CREATE INDEX seats_by_hold ON seats (hold_id) WHERE hold_id IS NOT NULL;
CREATE INDEX releasing_seats ON seats (event_id, section) WHERE status = 'releasing';

-- The seats each hold was given. Kept after release, as history.
CREATE TABLE hold_seats (
  hold_id uuid NOT NULL REFERENCES holds,
  seat_id text NOT NULL,
  PRIMARY KEY (hold_id, seat_id)
);

CREATE TABLE bookings (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hold_id    uuid NOT NULL UNIQUE REFERENCES holds,
  event_id   text NOT NULL REFERENCES events,
  user_id    text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX bookings_by_user ON bookings (user_id);

CREATE TABLE waitlist_entries (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seq        bigint GENERATED ALWAYS AS IDENTITY, -- the order people joined
  event_id   text NOT NULL,
  section    text NOT NULL,
  user_id    text NOT NULL,
  count      int  NOT NULL CHECK (count BETWEEN 1 AND 6),
  status     text NOT NULL DEFAULT 'waiting'
             CHECK (status IN ('waiting', 'offered', 'cancelled')),
  hold_id    uuid UNIQUE REFERENCES holds, -- the offer
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (event_id, section) REFERENCES sections,
  CHECK ((status = 'offered') = (hold_id IS NOT NULL))
);
CREATE UNIQUE INDEX one_waiting_entry_per_section
  ON waitlist_entries (event_id, section, user_id) WHERE status = 'waiting';
CREATE INDEX waiting_entries ON waitlist_entries (event_id, section, seq) WHERE status = 'waiting';
CREATE INDEX waitlist_by_user ON waitlist_entries (user_id);

CREATE TABLE idempotency_keys (
  user_id      text NOT NULL,
  key          text NOT NULL,
  request_hash text NOT NULL,
  status_code  int,
  body         jsonb,
  created_at   timestamptz NOT NULL,
  PRIMARY KEY (user_id, key)
);
CREATE INDEX idempotency_keys_by_age ON idempotency_keys (created_at);

-- Creates an event with 500 free seats. Used by the seed, the tests and the load script.
CREATE FUNCTION create_event(p_id text, p_name text, p_starts_at timestamptz, p_timezone text)
RETURNS void LANGUAGE sql AS $$
  INSERT INTO events (id, name, starts_at, timezone) VALUES (p_id, p_name, p_starts_at, p_timezone);

  INSERT INTO sections (event_id, section)
  SELECT p_id, s FROM unnest(ARRAY['A', 'B', 'C', 'D', 'E']) s;

  INSERT INTO seats (event_id, seat_id, section, row, number)
  SELECT p_id, format('%s-%s-%s', s, r, n), s, r, n
  FROM unnest(ARRAY['A', 'B', 'C', 'D', 'E']) s, generate_series(1, 10) r, generate_series(1, 10) n;
$$;
EOF
cat > apps/api/src/migrate.ts <<'EOF'
import { readdir, readFile } from 'node:fs/promises';
import pg from 'pg';

const MIGRATIONS = new URL('../migrations/', import.meta.url);
const LOCK_ID = 727_001;

/** Applies each new migration file once, in name order, each in its own transaction. */
export async function migrate(connectionString: string): Promise<void> {
  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    await client.query('SELECT pg_advisory_lock($1)', [LOCK_ID]); // released on disconnect
    await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY)');
    const { rows } = await client.query<{ name: string }>('SELECT name FROM schema_migrations');
    const applied = new Set(rows.map((row) => row.name));

    const files = (await readdir(MIGRATIONS)).filter((name) => name.endsWith('.sql')).sort();
    for (const name of files) {
      if (applied.has(name)) continue;
      // If a statement fails we disconnect, which rolls the whole file back.
      await client.query('BEGIN');
      await client.query(await readFile(new URL(name, MIGRATIONS), 'utf8'));
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [name]);
      await client.query('COMMIT');
      console.log(`Applied ${name}`);
    }
  } finally {
    await client.end();
  }
}

/** Creates Summer Concert unless it is already there, so restarts keep existing bookings. */
export async function seed(connectionString: string): Promise<void> {
  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    await client.query(`
      SELECT create_event('summer-concert', 'Summer Concert',
                          timestamp '2027-06-20 20:00' AT TIME ZONE 'Asia/Amman', 'Asia/Amman')
      WHERE NOT EXISTS (SELECT 1 FROM events WHERE id = 'summer-concert')`);
  } finally {
    await client.end();
  }
}
EOF
cat > apps/api/src/setup.ts <<'EOF'
import { config } from './common/config.js';
import { migrate, seed } from './migrate.js';

await migrate(config.databaseUrl);
await seed(config.databaseUrl);
console.log('Database is ready');
EOF
node - <<'EOF'
const fs=require('fs');let s=fs.readFileSync('docker-compose.yml','utf8');
s=s.replace(`  restart: unless-stopped
  depends_on:
    postgres: { condition: service_healthy }
    redis: { condition: service_healthy }
`,`  restart: unless-stopped
  depends_on:
    migrate: { condition: service_completed_successfully }
    redis: { condition: service_healthy }
`);
s=s.replace(`  api1:
    <<`,`  # Runs once at startup: creates the tables, then the event and its seats.
  migrate:
    <<: *api
    command: ["node", "dist/setup.js"]
    environment: *api-env
    restart: "no"
    depends_on:
      postgres: { condition: service_healthy }

  api1:
    <<`);
fs.writeFileSync('docker-compose.yml',s);
EOF
npm run typecheck -w apps/api 2>&1 | tail -5
docker compose up -d --build api1 api2 worker1 worker2 2>&1 | grep -iE 'error|migrate' ; docker compose run --rm migrate 2>&1 | tail -2
docker compose logs migrate | tail -4
docker compose exec -T postgres psql -U app seats -c "select id,starts_at at time zone 'UTC' utc from events" -c "select section,status,count(*) from seats group by 1,2 order by 1"
```

</details>

<details><summary>Result</summary>

```
> typecheck
> tsc --noEmit

#3 [migrate internal] load metadata for docker.io/library/node:22-alpine
#10 [migrate build 4/9] COPY apps/api/package.json apps/api/
#11 [migrate build 6/9] COPY load/package.json load/
#9 [migrate build 2/9] WORKDIR /repo
#7 [migrate build 5/9] COPY apps/web/package.json apps/web/
#8 [migrate build 3/9] COPY package.json package-lock.json ./
#22 [migrate] exporting to image
#27 [migrate] resolving provenance for metadata file
 Container seat-booking-migrate-1 Creating
 Container seat-booking-migrate-1 Created
 Container seat-booking-migrate-1 Starting
 Container seat-booking-migrate-1 Started
 Container seat-booking-migrate-1 Waiting
 Container seat-booking-migrate-1 Exited
 Container seat-booking-migrate-run-b17b6c0b9e29 Created
Database is ready
migrate-1  | Applied 001_schema.sql
migrate-1  | Database is ready
       id       |         utc
----------------+---------------------
 summer-concert | 2027-06-20 17:00:00
(1 row)

 section | status | count
---------+--------+-------
 A       | free   |   100
 B       | free   |   100
 C       | free   |   100
 D       | free   |   100
 E       | free   |   100
(5 rows)
```

</details>

### Claude

The database is correct, and a second run changes nothing. Step 3 starts with the T1 test, which should fail because the endpoint doesn't exist yet.

<details><summary>Tool: Bash: Commit step 2, write the hold tests and watch them fail</summary>

```
git add -A . ':!Shlenpower_Group_Seat_Booking_Task.md.html' && git commit -q -m "Add migrations and seed for the event and its 500 seats

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
cat > apps/api/vitest.config.ts <<'EOF'
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { include: ['test/**/*.test.ts'], testTimeout: 60_000, hookTimeout: 60_000 },
});
EOF
cat > apps/api/test/helpers.ts <<'EOF'
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { afterAll } from 'vitest';
import { config } from '../src/common/config.js';

export const API_URL = process.env.API_URL ?? 'http://localhost:8080';

/** The database the running services use. */
export const db = new pg.Pool({ connectionString: config.databaseUrl, max: 5 });
afterAll(() => db.end());

export const uniqueUser = (name = 'user') => `${name}-${randomUUID().slice(0, 8)}`;

/** Every test gets its own event with 500 free seats, so tests never disturb each other. */
export async function newEvent(pool: pg.Pool = db): Promise<string> {
  const id = `test-${randomUUID()}`;
  await pool.query(`SELECT create_event($1, 'Test event', now() + interval '30 days', 'Asia/Amman')`, [id]);
  return id;
}

export interface ApiResponse {
  status: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body: any;
  headers: Headers;
  instance: string | null;
}

export async function api(
  user: string,
  method: string,
  path: string,
  body?: unknown,
  headers: Record<string, string> = {},
): Promise<ApiResponse> {
  const response = await fetch(API_URL + path, {
    method,
    headers: { 'X-User-Id': user, 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  return {
    status: response.status,
    body: text ? JSON.parse(text) : undefined,
    headers: response.headers,
    instance: response.headers.get('X-Instance-Id'),
  };
}

export const hold = (user: string, eventId: string, seatIds: unknown, headers?: Record<string, string>) =>
  api(user, 'POST', `/events/${eventId}/holds`, { seatIds }, headers);
EOF
cat > apps/api/test/holds.test.ts <<'EOF'
import { expect, test } from 'vitest';
import { api, db, hold, newEvent, uniqueUser } from './helpers.js';

test('T1: 200 users want the same seat at the same moment, exactly one gets it', async () => {
  const eventId = await newEvent();
  const users = Array.from({ length: 200 }, () => uniqueUser());

  const responses = await Promise.all(users.map((user) => hold(user, eventId, ['B-4-7'])));

  expect(responses.filter((r) => r.status === 201)).toHaveLength(1);
  const losers = responses.filter((r) => r.status === 409);
  expect(losers).toHaveLength(199);
  for (const loser of losers) {
    expect(loser.body.error).toMatchObject({ code: 'SEAT_UNAVAILABLE', unavailable: ['B-4-7'] });
  }
  expect(new Set(responses.map((r) => r.instance))).toEqual(new Set(['api1', 'api2']));

  const { rows } = await db.query('SELECT count(*)::int AS holds FROM holds WHERE event_id = $1', [eventId]);
  expect(rows[0].holds).toBe(1);
});

test('users asking for overlapping seats in different orders never deadlock or share a seat', async () => {
  const eventId = await newEvent();
  const seats = ['A-1-1', 'A-1-2', 'A-1-3', 'A-1-4', 'A-1-5', 'A-1-6'];
  const responses = await Promise.all(
    Array.from({ length: 60 }, (_, i) => {
      const start = i % 6;
      const wanted = [...seats.slice(start), ...seats.slice(0, start)].slice(0, 3);
      return hold(uniqueUser(), eventId, i % 2 ? wanted : wanted.reverse());
    }),
  );
  expect(responses.every((r) => r.status === 201 || r.status === 409)).toBe(true);
  const given = responses.filter((r) => r.status === 201).flatMap((r) => r.body.seatIds);
  expect(given.length).toBeGreaterThan(0);
  expect(new Set(given).size).toBe(given.length);
});

test('a hold is all or nothing and lasts 10 minutes', async () => {
  const eventId = await newEvent();
  const [ali, sara] = [uniqueUser('ali'), uniqueUser('sara')];

  const first = await hold(ali, eventId, ['A-1-2']);
  expect(first.status).toBe(201);
  expect(first.body).toMatchObject({ seatIds: ['A-1-2'], status: 'active' });

  const second = await hold(sara, eventId, ['A-1-1', 'A-1-2', 'A-1-3']);
  expect(second.status).toBe(409);
  expect(second.body.error.unavailable).toEqual(['A-1-2']);

  const seatsFor = async (user: string) => {
    const { body } = await api(user, 'GET', `/events/${eventId}/seats`);
    return new Map(body.map((s: { seatId: string; status: string }) => [s.seatId, s.status]));
  };
  const seenByAli = await seatsFor(ali);
  expect(seenByAli.size).toBe(500);
  expect(seenByAli.get('A-1-2')).toBe('mine');
  const seenBySara = await seatsFor(sara);
  expect(seenBySara.get('A-1-1')).toBe('free');
  expect(seenBySara.get('A-1-2')).toBe('held');

  const { rows } = await db.query(
    `SELECT extract(epoch FROM expires_at - created_at)::int AS seconds FROM holds WHERE id = $1`,
    [first.body.holdId],
  );
  expect(rows[0].seconds).toBe(600);
});

test('a user has at most one active hold, even with simultaneous requests', async () => {
  const eventId = await newEvent();
  const user = uniqueUser();
  const responses = await Promise.all(
    Array.from({ length: 8 }, (_, i) => hold(user, eventId, [`C-1-${i + 1}`])),
  );
  expect(responses.filter((r) => r.status === 201)).toHaveLength(1);
  const codes = responses.filter((r) => r.status !== 201).map((r) => r.body.error.code);
  expect(codes).toEqual(Array(7).fill('ACTIVE_HOLD_EXISTS'));
});

test.each([
  ['no seats', []],
  ['more than 6', ['A-1-1', 'A-1-2', 'A-1-3', 'A-1-4', 'A-1-5', 'A-1-6', 'A-1-7']],
  ['unknown seat', ['Z-1-1']],
  ['duplicates', ['A-1-1', 'A-1-1']],
  ['not a list', 'A-1-1'],
  ['not strings', [1]],
])('rejects invalid seats: %s', async (_name, seatIds) => {
  const response = await hold(uniqueUser(), await newEvent(), seatIds);
  expect(response.status).toBe(400);
  expect(response.body.error.code).toBe('INVALID_REQUEST');
});

test('needs a valid user id and an existing event', async () => {
  const eventId = await newEvent();
  expect((await hold('', eventId, ['A-1-1'])).status).toBe(400);
  expect((await hold('x'.repeat(51), eventId, ['A-1-1'])).status).toBe(400);
  expect((await hold(encodeURIComponent('ليلى'.repeat(12)), eventId, ['A-1-1'])).status).toBe(201);
  expect((await hold(uniqueUser(), 'nope', ['A-1-1'])).body.error.code).toBe('EVENT_NOT_FOUND');
  expect((await api(uniqueUser(), 'GET', '/events/summer-concert')).body).toEqual({
    id: 'summer-concert',
    name: 'Summer Concert',
    startsAt: '2027-06-20T17:00:00.000Z',
    timezone: 'Asia/Amman',
    sections: ['A', 'B', 'C', 'D', 'E'],
  });
});
EOF
cd apps/api && npx vitest run 2>&1 | grep -E '✓|×|Tests|AssertionError' | head -30
```

</details>

<details><summary>Result</summary>

```
× T1: 200 users want the same seat at the same moment, exactly one gets it 356ms
   × users asking for overlapping seats in different orders never deadlock or share a seat 49ms
   × a hold is all or nothing and lasts 10 minutes 21ms
   × a user has at most one active hold, even with simultaneous requests 24ms
   × rejects invalid seats: no seats 21ms
   × rejects invalid seats: more than 6 19ms
   × rejects invalid seats: unknown seat 19ms
   × rejects invalid seats: duplicates 19ms
   × rejects invalid seats: not a list 19ms
   × rejects invalid seats: not strings 21ms
   × needs a valid user id and an existing event 20ms
⎯⎯⎯⎯⎯⎯ Failed Tests 11 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected [] to have a length of 1 but got +0
AssertionError: expected false to be true // Object.is equality
AssertionError: expected 404 to be 201 // Object.is equality
AssertionError: expected [] to have a length of 1 but got +0
AssertionError: expected 404 to be 400 // Object.is equality
AssertionError: expected 404 to be 400 // Object.is equality
      Tests  11 failed (11)
```

</details>

### Claude

They fail for the right reason: a 404 on the missing route. Now the implementation.

<details><summary>Tool: Bash: Implement holds and seat listing, redeploy the API and run the tests</summary>

```
cd "<project>"
cat > apps/api/src/common/user-id.ts <<'EOF'
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { ApiError } from './errors.js';

const MAX_LENGTH = 50;

/** The user named in the X-User-Id header. There is no login, so it is trusted as is. */
export const UserId = createParamDecorator((_data: unknown, context: ExecutionContext): string => {
  const userId = decode(context.switchToHttp().getRequest<Request>().header('X-User-Id') ?? '').trim();
  if (!userId || [...userId].length > MAX_LENGTH || userId.includes('\0')) {
    throw new ApiError('INVALID_REQUEST', `X-User-Id must have 1 to ${MAX_LENGTH} characters`);
  }
  return userId;
});

/** Browsers cannot send an Arabic name in a header, so the page percent-encodes it. */
function decode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value; // An ordinary id that happens to contain a % sign.
  }
}
EOF
cat > apps/api/src/common/uuid.ts <<'EOF'
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Postgres raises an error for a malformed uuid. We treat it as an unknown id. */
export const isUuid = (value: string): boolean => UUID.test(value);
EOF
cat > apps/api/src/events/events.service.ts <<'EOF'
import { Injectable } from '@nestjs/common';
import { Db } from '../common/db.js';
import { ApiError } from '../common/errors.js';

@Injectable()
export class EventsService {
  constructor(private readonly db: Db) {}

  async getEvent(eventId: string) {
    const { rows } = await this.db.pool.query(
      `SELECT id, name, starts_at AS "startsAt", timezone,
              ARRAY(SELECT section FROM sections WHERE event_id = events.id ORDER BY section) AS sections
       FROM events WHERE id = $1`,
      [eventId],
    );
    if (!rows[0]) throw new ApiError('EVENT_NOT_FOUND', 'This event does not exist');
    return rows[0];
  }

  /** Users see 'releasing' seats as held, because they are reserved for the waitlist. */
  async getSeats(eventId: string, userId: string) {
    const { rows } = await this.db.pool.query(
      `SELECT s.seat_id AS "seatId", s.section, s.row, s.number,
              CASE WHEN s.status = 'held' AND h.user_id = $2 THEN 'mine'
                   WHEN s.status = 'releasing' THEN 'held'
                   ELSE s.status END AS status
       FROM seats s LEFT JOIN holds h ON h.id = s.hold_id
       WHERE s.event_id = $1
       ORDER BY s.section, s.row, s.number`,
      [eventId, userId],
    );
    if (rows.length === 0) throw new ApiError('EVENT_NOT_FOUND', 'This event does not exist');
    return rows;
  }
}
EOF
cat > apps/api/src/events/events.controller.ts <<'EOF'
import { Controller, Get, Param } from '@nestjs/common';
import { UserId } from '../common/user-id.js';
import { EventsService } from './events.service.js';

@Controller('events/:eventId')
export class EventsController {
  constructor(private readonly events: EventsService) {}

  @Get()
  getEvent(@UserId() _userId: string, @Param('eventId') eventId: string) {
    return this.events.getEvent(eventId);
  }

  @Get('seats')
  getSeats(@UserId() userId: string, @Param('eventId') eventId: string) {
    return this.events.getSeats(eventId, userId);
  }
}
EOF
cat > apps/api/src/holds/hold-seats.ts <<'EOF'
import type { Tx } from '../common/db.js';

export interface NewHold {
  holdId: string;
  expiresAt: Date;
}

/**
 * Gives seats to a user for 10 minutes. The caller must already have locked the
 * seats and checked that they are available.
 * Returns null if the user already has an active hold (R2). The unique index
 * decides this, so it is also correct for simultaneous requests.
 */
export async function giveSeats(
  tx: Tx,
  hold: { eventId: string; userId: string; seatIds: string[]; fromWaitlist: boolean },
): Promise<NewHold | null> {
  const { rows } = await tx.query<NewHold>(
    `INSERT INTO holds (event_id, user_id, from_waitlist, created_at, expires_at)
     SELECT $1, $2, $3, t, t + interval '10 minutes' FROM clock_timestamp() t
     ON CONFLICT (event_id, user_id) WHERE status = 'active' DO NOTHING
     RETURNING id AS "holdId", expires_at AS "expiresAt"`,
    [hold.eventId, hold.userId, hold.fromWaitlist],
  );
  const created = rows[0];
  if (!created) return null;

  await tx.query(`INSERT INTO hold_seats (hold_id, seat_id) SELECT $1, unnest($2::text[])`, [
    created.holdId,
    hold.seatIds,
  ]);
  await tx.query(
    `UPDATE seats SET status = 'held', hold_id = $1 WHERE event_id = $2 AND seat_id = ANY($3)`,
    [created.holdId, hold.eventId, hold.seatIds],
  );
  return created;
}
EOF
cat > apps/api/src/holds/holds.service.ts <<'EOF'
import { Injectable } from '@nestjs/common';
import type { Tx } from '../common/db.js';
import { ApiError } from '../common/errors.js';
import { giveSeats } from './hold-seats.js';

@Injectable()
export class HoldsService {
  /**
   * R1 and R3: lock the seats, check all of them, then hold all of them.
   * Everyone locks in seat_id order, so two overlapping requests cannot
   * each hold a lock the other needs.
   */
  async create(tx: Tx, eventId: string, userId: string, seatIds: string[]) {
    const { rows: found } = await tx.query(
      `SELECT EXISTS (SELECT 1 FROM holds WHERE event_id = $1 AND user_id = $2 AND status = 'active') AS "hasHold"
       FROM events WHERE id = $1`,
      [eventId, userId],
    );
    if (!found[0]) throw new ApiError('EVENT_NOT_FOUND', 'This event does not exist');
    if (found[0].hasHold) throw activeHoldExists();

    const { rows: seats } = await tx.query<{ seatId: string; status: string }>(
      `SELECT seat_id AS "seatId", status FROM seats
       WHERE event_id = $1 AND seat_id = ANY($2)
       ORDER BY seat_id FOR UPDATE`,
      [eventId, seatIds],
    );
    if (seats.length < seatIds.length) {
      const known = new Set(seats.map((seat) => seat.seatId));
      const unknown = seatIds.filter((id) => !known.has(id));
      throw new ApiError('INVALID_REQUEST', `Unknown seats: ${unknown.join(', ')}`);
    }
    const unavailable = seats.filter((seat) => seat.status !== 'free').map((seat) => seat.seatId);
    if (unavailable.length > 0) {
      throw new ApiError('SEAT_UNAVAILABLE', `Not free: ${unavailable.join(', ')}`, { unavailable });
    }

    const hold = await giveSeats(tx, { eventId, userId, seatIds, fromWaitlist: false });
    if (!hold) throw activeHoldExists();
    return { holdId: hold.holdId, seatIds, status: 'active', expiresAt: hold.expiresAt };
  }
}

const activeHoldExists = () =>
  new ApiError('ACTIVE_HOLD_EXISTS', 'You already have an active hold for this event');
EOF
cat > apps/api/src/holds/holds.controller.ts <<'EOF'
import { Body, Controller, Param, Post } from '@nestjs/common';
import { Db } from '../common/db.js';
import { ApiError } from '../common/errors.js';
import { UserId } from '../common/user-id.js';
import { HoldsService } from './holds.service.js';

const MAX_SEATS = 6;

@Controller()
export class HoldsController {
  constructor(
    private readonly db: Db,
    private readonly holds: HoldsService,
  ) {}

  @Post('events/:eventId/holds')
  create(@UserId() userId: string, @Param('eventId') eventId: string, @Body() body: unknown) {
    const seatIds = parseSeatIds(body);
    return this.db.transaction((tx) => this.holds.create(tx, eventId, userId, seatIds));
  }
}

function parseSeatIds(body: unknown): string[] {
  const seatIds = (body as { seatIds?: unknown } | null | undefined)?.seatIds;
  if (!Array.isArray(seatIds) || !seatIds.every((id): id is string => typeof id === 'string')) {
    throw new ApiError('INVALID_REQUEST', 'seatIds must be a list of seat ids');
  }
  if (seatIds.length < 1 || seatIds.length > MAX_SEATS) {
    throw new ApiError('INVALID_REQUEST', `Choose 1 to ${MAX_SEATS} seats`);
  }
  if (new Set(seatIds).size !== seatIds.length) {
    throw new ApiError('INVALID_REQUEST', 'Each seat can be listed only once');
  }
  return seatIds;
}
EOF
cat > apps/api/src/app.module.ts <<'EOF'
import { Module } from '@nestjs/common';
import { Db } from './common/db.js';
import { RedisClient } from './common/redis.js';
import { EventsController } from './events/events.controller.js';
import { EventsService } from './events/events.service.js';
import { HealthController } from './health.controller.js';
import { HoldsController } from './holds/holds.controller.js';
import { HoldsService } from './holds/holds.service.js';

@Module({
  controllers: [HealthController, EventsController, HoldsController],
  providers: [Db, RedisClient, EventsService, HoldsService],
})
export class AppModule {}
EOF
cat > "$TEMP/up.sh" <<'EOF'
EOF
npm run typecheck -w apps/api 2>&1 | grep error
docker compose up -d --build --wait api1 api2 worker1 worker2 2>&1 | grep -iE 'error|unhealthy'
docker compose restart nginx 2>&1 | tail -1; sleep 1; npm test 2>&1 | grep -E '✓|×|Tests|Error' | head -30
```

</details>

<details><summary>Result</summary>

```
Container seat-booking-nginx-1 Started
      Tests  11 passed (11)
```

</details>

<details><summary>Tool: Bash: Harden ports, add confirm, cancel and expiry, then run the T2 race tests</summary>

```
rm -f "$TEMP/up.sh"
node - <<'EOF'
const fs=require('fs');
const edit=(f,pairs)=>{let s=fs.readFileSync(f,'utf8');for(const [a,b] of pairs){if(!s.includes(a))throw new Error(f+': '+a);s=s.replace(a,b)}fs.writeFileSync(f,s)};
edit('docker-compose.yml',[['["5433:5432"]','["127.0.0.1:5433:5432"] # this computer only, for the tests'],['["6380:6379"]','["127.0.0.1:6380:6379"]']]);
edit('nginx/nginx.conf',[['  # Round robin','  # Look the APIs up again when they are rebuilt and get a new address.\n  resolver 127.0.0.11 valid=2s;\n\n  # Round robin'],
['    server api1:3001;\n    server api2:3001;','    zone api 64k;\n    server api1:3001 resolve;\n    server api2:3001 resolve;']]);
edit('apps/api/src/common/db.ts',[[`  readonly pool: pg.Pool;

  constructor() {
    this.pool = Db.createPool(config.databaseUrl, config.poolSize);
  }

  static createPool(connectionString: string, max: number): pg.Pool {
    const pool = new pg.Pool({ connectionString, max, connectionTimeoutMillis: 10_000 });`,`  constructor(readonly pool: pg.Pool) {}

  static connect(connectionString = config.databaseUrl, max = config.poolSize): Db {
    const pool = new pg.Pool({
      connectionString,
      max,
      connectionTimeoutMillis: 10_000,
      // A process that hangs mid-transaction loses its locks after 10 seconds.
      idle_in_transaction_session_timeout: 10_000,
    });`],['    return pool;\n','    return new Db(pool);\n'],["import { Injectable, OnApplicationShutdown }","import { OnApplicationShutdown }"],["@Injectable()\n",""]]);
edit('apps/api/src/app.module.ts',[['providers: [Db,','providers: [{ provide: Db, useFactory: () => Db.connect() },']]);
edit('apps/api/src/holds/holds.service.ts',[["import { giveSeats } from './hold-seats.js';","import { isUuid } from '../common/uuid.js';\nimport { giveSeats, lockSeatsOf, releaseHold } from './hold-seats.js';"],[`expiresAt: hold.expiresAt };
  }
`,`expiresAt: hold.expiresAt };
  }

  /** R5: confirm and expiry lock the same hold row, so only one of them can win. */
  async confirm(tx: Tx, holdId: string, userId: string) {
    const hold = await this.lockOwnHold(tx, holdId, userId);
    if (hold.status === 'expired' || (hold.status === 'active' && hold.overdue)) {
      throw new ApiError('HOLD_EXPIRED', 'This hold has expired');
    }
    if (hold.status !== 'active') throw new ApiError('HOLD_NOT_ACTIVE', \`This hold is already \${hold.status}\`);

    const seatIds = await lockSeatsOf(tx, holdId);
    await tx.query(\`UPDATE holds SET status = 'confirmed' WHERE id = $1\`, [holdId]);
    await tx.query(\`UPDATE seats SET status = 'booked' WHERE hold_id = $1\`, [holdId]);
    const { rows } = await tx.query<{ id: string }>(
      \`INSERT INTO bookings (hold_id, event_id, user_id) SELECT id, event_id, user_id FROM holds WHERE id = $1 RETURNING id\`,
      [holdId],
    );
    return { bookingId: rows[0]!.id, seatIds };
  }

  async cancel(tx: Tx, holdId: string, userId: string): Promise<void> {
    const hold = await this.lockOwnHold(tx, holdId, userId);
    if (hold.status !== 'active' || hold.overdue) {
      throw new ApiError('HOLD_NOT_ACTIVE', \`This hold is already \${hold.overdue ? 'expired' : hold.status}\`);
    }
    await releaseHold(tx, holdId, 'cancelled');
  }

  private async lockOwnHold(tx: Tx, holdId: string, userId: string) {
    const notFound = new ApiError('HOLD_NOT_FOUND', 'This hold does not exist');
    if (!isUuid(holdId)) throw notFound;
    const { rows } = await tx.query<{ status: string }>(
      'SELECT status FROM holds WHERE id = $1 AND user_id = $2 FOR UPDATE',
      [holdId, userId],
    );
    if (!rows[0]) throw notFound;
    // Read the clock in a second query. We may have waited for the lock, and
    // the hold may have passed its expiry time during that wait.
    const { rows: clock } = await tx.query<{ overdue: boolean }>(
      'SELECT expires_at <= clock_timestamp() AS overdue FROM holds WHERE id = $1',
      [holdId],
    );
    return { status: rows[0].status, overdue: rows[0].status === 'active' && clock[0]!.overdue };
  }
`]]);
edit('apps/api/src/holds/holds.controller.ts',[['Body, Controller, Param, Post','Body, Controller, Delete, HttpCode, Param, Post'],[`seatIds));
  }
`,`seatIds));
  }

  @Post('holds/:holdId/confirm')
  @HttpCode(200)
  confirm(@UserId() userId: string, @Param('holdId') holdId: string) {
    return this.db.transaction((tx) => this.holds.confirm(tx, holdId, userId));
  }

  @Delete('holds/:holdId')
  @HttpCode(204)
  cancel(@UserId() userId: string, @Param('holdId') holdId: string) {
    return this.db.transaction((tx) => this.holds.cancel(tx, holdId, userId));
  }
`]]);
EOF
cat >> apps/api/src/holds/hold-seats.ts <<'EOF'

/** Locks the seats of a hold in seat_id order, the same order that create uses. */
export async function lockSeatsOf(tx: Tx, holdId: string): Promise<string[]> {
  const { rows } = await tx.query<{ seatId: string }>(
    `SELECT seat_id AS "seatId" FROM seats WHERE hold_id = $1 ORDER BY seat_id FOR UPDATE`,
    [holdId],
  );
  return rows.map((row) => row.seatId);
}

/**
 * Takes the seats back from a hold. The caller must already have locked the
 * hold and checked that it is active.
 * If anyone is waiting for the section, the seats are reserved for the waitlist
 * and a worker decides who gets them. Otherwise they are free at once.
 */
export async function releaseHold(tx: Tx, holdId: string, status: 'cancelled' | 'expired'): Promise<void> {
  await lockSeatsOf(tx, holdId);
  await tx.query('UPDATE holds SET status = $2 WHERE id = $1', [holdId, status]);
  await tx.query(
    `UPDATE seats s SET hold_id = NULL, status = CASE
       WHEN EXISTS (SELECT 1 FROM waitlist_entries w
                    WHERE w.event_id = s.event_id AND w.section = s.section AND w.status = 'waiting')
       THEN 'releasing' ELSE 'free' END
     WHERE s.hold_id = $1`,
    [holdId],
  );
}
EOF
cat > apps/api/src/holds/expiry.worker.ts <<'EOF'
import { Injectable } from '@nestjs/common';
import { Db } from '../common/db.js';
import { releaseHold } from './hold-seats.js';

@Injectable()
export class ExpiryWorker {
  constructor(private readonly db: Db) {}

  /**
   * Expires one overdue hold. Returns false when there is nothing to do.
   * SKIP LOCKED makes each worker take a different hold. If a worker crashes,
   * Postgres undoes its transaction and the hold is still there for the next one.
   */
  runOnce(): Promise<boolean> {
    return this.db.transaction(async (tx) => {
      const { rows } = await tx.query<{ id: string }>(
        `SELECT id FROM holds WHERE status = 'active' AND expires_at <= now()
         ORDER BY expires_at LIMIT 1 FOR UPDATE SKIP LOCKED`,
      );
      if (!rows[0]) return false;
      await releaseHold(tx, rows[0].id, 'expired');
      return true;
    });
  }
}
EOF
cat > apps/api/src/worker.module.ts <<'EOF'
import { Module } from '@nestjs/common';
import { Db } from './common/db.js';
import { ExpiryWorker } from './holds/expiry.worker.js';
import { WorkerLoop } from './worker-loop.js';

@Module({ providers: [{ provide: Db, useFactory: () => Db.connect() }, ExpiryWorker, WorkerLoop] })
export class WorkerModule {}
EOF
cat > apps/api/src/worker-loop.ts <<'EOF'
import { setTimeout as sleep } from 'node:timers/promises';
import { BeforeApplicationShutdown, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { ExpiryWorker } from './holds/expiry.worker.js';

const POLL_INTERVAL_MS = 500;

/** Does all available work, waits half a second, and starts again. */
@Injectable()
export class WorkerLoop implements OnApplicationBootstrap, BeforeApplicationShutdown {
  private running = true;
  private finished?: Promise<void>;

  constructor(private readonly expiry: ExpiryWorker) {}

  onApplicationBootstrap(): void {
    this.finished = this.run();
  }

  /** Finishes the current piece of work before the database connection closes. */
  async beforeApplicationShutdown(): Promise<void> {
    this.running = false;
    await this.finished;
  }

  private async run(): Promise<void> {
    while (this.running) {
      await this.drain(() => this.expiry.runOnce());
      await sleep(POLL_INTERVAL_MS);
    }
  }

  private async drain(runOnce: () => Promise<boolean>): Promise<void> {
    try {
      while (this.running && (await runOnce()));
    } catch (error) {
      console.error('Background work failed, will retry:', error);
    }
  }
}
EOF
cat > apps/api/src/worker.ts <<'EOF'
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { config } from './common/config.js';
import { WorkerModule } from './worker.module.js';

const app = await NestFactory.createApplicationContext(WorkerModule, { logger: ['error', 'warn'] });
app.enableShutdownHooks();
console.log(`Worker ${config.instanceId} started`);
EOF
cat > apps/api/test/isolated-db.ts <<'EOF'
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll } from 'vitest';
import { config } from '../src/common/config.js';
import { Db } from '../src/common/db.js';
import { migrate } from '../src/migrate.js';
import { db as admin } from './helpers.js';

/**
 * A separate database on the same Postgres server. The workers from docker
 * compose do not see it, so only the workers a test starts can do the work.
 */
export function useIsolatedDb(): { db: Db; url: string } {
  const name = `test_${randomUUID().replaceAll('-', '')}`;
  const url = new URL(config.databaseUrl);
  url.pathname = `/${name}`;
  const db = Db.connect(url.href, 10);

  beforeAll(async () => {
    await admin.query(`CREATE DATABASE ${name}`);
    await migrate(url.href);
  });
  afterAll(async () => {
    await db.pool.end();
    await admin.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
  });
  return { db, url: url.href };
}
EOF
cat > apps/api/test/confirm-expiry.test.ts <<'EOF'
import { setTimeout as sleep } from 'node:timers/promises';
import { expect, test } from 'vitest';
import { ExpiryWorker } from '../src/holds/expiry.worker.js';
import { HoldsService } from '../src/holds/holds.service.js';
import { newEvent, uniqueUser } from './helpers.js';
import { useIsolatedDb } from './isolated-db.js';

const { db } = useIsolatedDb();
const holds = new HoldsService();
const workers = [new ExpiryWorker(db), new ExpiryWorker(db)];

const createHold = (eventId: string, user: string, seatIds: string[]) =>
  db.transaction((tx) => holds.create(tx, eventId, user, seatIds));
const confirm = (holdId: string, user: string) => db.transaction((tx) => holds.confirm(tx, holdId, user));
const cancel = (holdId: string, user: string) => db.transaction((tx) => holds.cancel(tx, holdId, user));
const setExpiry = (holdId: string, ms: number) =>
  db.pool.query(`UPDATE holds SET expires_at = clock_timestamp() + $2 * interval '1 ms' WHERE id = $1`, [holdId, ms]);

async function stateOf(holdId: string, eventId: string, seatIds: string[]) {
  const { rows } = await db.pool.query(
    `SELECT (SELECT status FROM holds WHERE id = $1) AS hold,
            (SELECT count(*)::int FROM bookings WHERE hold_id = $1) AS bookings,
            (SELECT array_agg(DISTINCT status) FROM seats WHERE event_id = $2 AND seat_id = ANY($3)) AS seats`,
    [holdId, eventId, seatIds],
  );
  return rows[0];
}

test('T2: a confirm and an expiry at the same moment, 50 times: exactly one wins', async () => {
  const eventId = await newEvent(db.pool);
  const wins = { confirm: 0, expiry: 0 };

  for (let run = 0; run < 50; run++) {
    const user = uniqueUser();
    const seatIds = [`A-${1 + (run % 10)}-1`, `A-${1 + (run % 10)}-2`].map((id) => id.replace('A', 'ABCDE'[Math.floor(run / 10)]!));
    const { holdId } = await createHold(eventId, user, seatIds);
    await setExpiry(holdId, 25);

    // The confirm lands within about 12 ms of the expiry, on either side of it,
    // while two workers keep trying to expire the hold.
    const stop = Date.now() + 50;
    const expireRepeatedly = async (worker: ExpiryWorker) => {
      let expired = 0;
      while (Date.now() < stop) if (await worker.runOnce()) expired++;
      return expired;
    };
    const [confirmed, ...expiries] = await Promise.all([
      sleep(12 + Math.random() * 25).then(() => confirm(holdId, user)).then(
        () => true,
        (error) => {
          expect(error.code).toBe('HOLD_EXPIRED');
          return false;
        },
      ),
      ...workers.map(expireRepeatedly),
    ]);

    const expired = expiries.reduce((a, b) => a + b, 0);
    expect(expired).toBe(confirmed ? 0 : 1);
    expect(await stateOf(holdId, eventId, seatIds)).toEqual(
      confirmed
        ? { hold: 'confirmed', bookings: 1, seats: ['booked'] }
        : { hold: 'expired', bookings: 0, seats: ['free'] },
    );
    wins[confirmed ? 'confirm' : 'expiry']++;
  }

  console.log('T2 winners:', wins);
  // If one side always won, the race was not really tested.
  expect(wins.confirm).toBeGreaterThan(0);
  expect(wins.expiry).toBeGreaterThan(0);
});

test('a confirm that waited for a lock until after the expiry time fails', async () => {
  const eventId = await newEvent(db.pool);
  const user = uniqueUser();
  const { holdId } = await createHold(eventId, user, ['A-1-1']);
  await setExpiry(holdId, 200);

  const blocker = await db.pool.connect();
  await blocker.query('BEGIN');
  await blocker.query('SELECT 1 FROM holds WHERE id = $1 FOR UPDATE', [holdId]);
  const attempt = confirm(holdId, user).catch((error) => error); // starts before the expiry
  await sleep(300);
  await blocker.query('COMMIT');
  blocker.release();

  expect((await attempt).code).toBe('HOLD_EXPIRED');
});

test('an overdue hold cannot be confirmed or cancelled, even when no worker is running', async () => {
  const eventId = await newEvent(db.pool);
  const user = uniqueUser();
  const { holdId } = await createHold(eventId, user, ['A-1-1']);
  await setExpiry(holdId, 0);
  await expect(confirm(holdId, user)).rejects.toMatchObject({ code: 'HOLD_EXPIRED' });
  await expect(cancel(holdId, user)).rejects.toMatchObject({ code: 'HOLD_NOT_ACTIVE' });
});

test('cancel releases the seats at once, and only the owner can do it', async () => {
  const eventId = await newEvent(db.pool);
  const [ali, sara] = [uniqueUser('ali'), uniqueUser('sara')];
  const { holdId } = await createHold(eventId, ali, ['A-1-1']);
  await expect(cancel(holdId, sara)).rejects.toMatchObject({ code: 'HOLD_NOT_FOUND' });
  await expect(confirm(holdId, sara)).rejects.toMatchObject({ code: 'HOLD_NOT_FOUND' });
  await expect(confirm('not-a-uuid', ali)).rejects.toMatchObject({ code: 'HOLD_NOT_FOUND' });

  await cancel(holdId, ali);
  expect(await stateOf(holdId, eventId, ['A-1-1'])).toEqual({ hold: 'cancelled', bookings: 0, seats: ['free'] });
  await expect(cancel(holdId, ali)).rejects.toMatchObject({ code: 'HOLD_NOT_ACTIVE' });
  await expect(confirm(holdId, ali)).rejects.toMatchObject({ code: 'HOLD_NOT_ACTIVE' });

  const next = await createHold(eventId, sara, ['A-1-1']);
  expect((await confirm(next.holdId, sara)).seatIds).toEqual(['A-1-1']);
  await expect(confirm(next.holdId, sara)).rejects.toMatchObject({ code: 'HOLD_NOT_ACTIVE' });
});
EOF
npm run typecheck -w apps/api 2>&1 | grep error
(docker compose up -d --build --wait api1 api2 worker1 worker2 nginx 2>&1 | grep -iE 'error|unhealthy') &
(cd apps/api && npx vitest run test/confirm-expiry.test.ts 2>&1 | grep -E '✓|×|Tests|Error|winners|expected' | head -30) & wait
```

</details>

<details><summary>Result</summary>

```
Tests  4 passed (4)
```

</details>

### Claude

All four pass, but the output didn't show how often each side won, so I'll print that. I'll also break the code on purpose in a scratch copy to confirm these tests catch it.

<details><summary>Tool: Bash: Run all tests, and in parallel run them against a deliberately broken copy</summary>

```
docker compose restart nginx 2>&1 | tail -1
S=<scratch>; mkdir -p "$S"
# mutated copy placed beside the original so node_modules resolves; removed afterwards
rm -rf apps/api-mut && cp -r apps/api apps/api-mut
sed -i 's/expires_at <= clock_timestamp() AS overdue/expires_at <= now() AS overdue/' apps/api-mut/src/holds/holds.service.ts
sed -i "s/user_id = \$2 FOR UPDATE/user_id = \$2/" apps/api-mut/src/holds/holds.service.ts
(cd apps/api && npx vitest run --reporter=verbose >"$S/real.log" 2>&1) &
(cd apps/api-mut && npx vitest run --reporter=verbose test/confirm-expiry.test.ts >"$S/mut.log" 2>&1) & wait
rm -rf apps/api-mut
echo REAL; grep -E '✓|×|Tests|winners' "$S/real.log"; echo MUTATED; grep -E '✓|×|Tests|winners' "$S/mut.log"
```

</details>

<details><summary>Result</summary>

```
Container seat-booking-nginx-1 Started
REAL
MUTATED
```

</details>

<details><summary>Tool: Bash: Read the saved test logs</summary>

```
S=<scratch>; tail -c 1500 $S/real.log; echo ======; tail -c 2500 $S/mut.log; git status --short | head
```

</details>

<details><summary>Result</summary>

```
Error: must not have multiple workspaces with the same name
package '@seat-booking/api' has conflicts in the following paths:
    <project>\apps\api
    <project>\apps\api-mut
    at getError (<programs>\nodejs\node_modules\npm\node_modules\@npmcli\map-workspaces\lib\index.js:82:24)
    at mapWorkspaces (<programs>\nodejs\node_modules\npm\node_modules\@npmcli\map-workspaces\lib\index.js:164:11)
    at async Config.loadLocalPrefix (<programs>\nodejs\node_modules\npm\node_modules\@npmcli\config\lib\index.js:682:28)
    at async Config.loadProjectConfig (<programs>\nodejs\node_modules\npm\node_modules\@npmcli\config\lib\index.js:611:5)
    at async Config.load (<programs>\nodejs\node_modules\npm\node_modules\@npmcli\config\lib\index.js:247:5)
    at async main (<programs>\nodejs\node_modules\npm\bin\npm-prefix.js:21:5) {
  code: 'EDUPLICATEWORKSPACE'
}
Could not determine Node.js install directory
======
Error: must not have multiple workspaces with the same name
package '@seat-booking/api' has conflicts in the following paths:
    <project>\apps\api
    <project>\apps\api-mut
    at getError (<programs>\nodejs\node_modules\npm\node_modules\@npmcli\map-workspaces\lib\index.js:82:24)
    at mapWorkspaces (<programs>\nodejs\node_modules\npm\node_modules\@npmcli\map-workspaces\lib\index.js:164:11)
    at async Config.loadLocalPrefix (<programs>\nodejs\node_modules\npm\node_modules\@npmcli\config\lib\index.js:682:28)
    at async Config.loadProjectConfig (<programs>\nodejs\node_modules\npm\node_modules\@npmcli\config\lib\index.js:611:5)
    at async Config.load (<programs>\nodejs\node_modules\npm\node_modules\@npmcli\config\lib\index.js:247:5)
    at async main (<programs>\nodejs\node_modules\npm\bin\npm-prefix.js:21:5) {
  code: 'EDUPLICATEWORKSPACE'
}
Could not determine Node.js install directory
 M apps/api/src/app.module.ts
 M apps/api/src/common/db.ts
 M apps/api/src/worker.module.ts
 M apps/api/src/worker.ts
 M docker-compose.yml
 M nginx/nginx.conf
?? Shlenpower_Group_Seat_Booking_Task.md.html
?? apps/api/src/common/user-id.ts
?? apps/api/src/common/uuid.ts
?? apps/api/src/events/
```

</details>

### Claude

My broken copy clashed with the npm workspace, so nothing ran. I'll put the copy outside `apps/` instead.

<details><summary>Tool: Bash: Run the real tests and a deliberately broken copy in parallel</summary>

```
S=<scratch>; R="$PWD"
rm -rf mut.tmp && cp -r apps/api mut.tmp
sed -i 's/expires_at <= clock_timestamp() AS overdue/expires_at <= now() AS overdue/; s/user_id = \$2 FOR UPDATE/user_id = $2/' mut.tmp/src/holds/holds.service.ts
diff apps/api/src/holds/holds.service.ts mut.tmp/src/holds/holds.service.ts
V="$R/node_modules/vitest/vitest.mjs"
(cd apps/api && node "$V" run --reporter=verbose >"$S/real.log" 2>&1) &
(cd mut.tmp && node "$V" run --reporter=verbose test/confirm-expiry.test.ts >"$S/mut.log" 2>&1) & wait
rm -rf mut.tmp
echo REAL; grep -E '✓|×|Tests|winners' "$S/real.log"; echo MUTATED; grep -E '✓|×|Tests|winners|Error:' "$S/mut.log"
```

</details>

<details><summary>Result</summary>

```
74c74
<       'SELECT status FROM holds WHERE id = $1 AND user_id = $2 FOR UPDATE',
---
>       'SELECT status FROM holds WHERE id = $1 AND user_id = $2',
81c81
<       'SELECT expires_at <= clock_timestamp() AS overdue FROM holds WHERE id = $1',
---
>       'SELECT expires_at <= now() AS overdue FROM holds WHERE id = $1',
REAL
 ✓ test/holds.test.ts > T1: 200 users want the same seat at the same moment, exactly one gets it 672ms
 ✓ test/holds.test.ts > users asking for overlapping seats in different orders never deadlock or share a seat 118ms
 ✓ test/holds.test.ts > a hold is all or nothing and lasts 10 minutes 55ms
 ✓ test/holds.test.ts > a user has at most one active hold, even with simultaneous requests 26ms
 ✓ test/holds.test.ts > rejects invalid seats: no seats 15ms
 ✓ test/holds.test.ts > rejects invalid seats: more than 6 22ms
 ✓ test/holds.test.ts > rejects invalid seats: unknown seat 25ms
 ✓ test/holds.test.ts > rejects invalid seats: duplicates 17ms
 ✓ test/holds.test.ts > rejects invalid seats: not a list 17ms
 ✓ test/holds.test.ts > rejects invalid seats: not strings 20ms
 ✓ test/holds.test.ts > needs a valid user id and an existing event 44ms
T2 winners: { confirm: 15, expiry: 35 }
 ✓ test/confirm-expiry.test.ts > T2: a confirm and an expiry at the same moment, 50 times: exactly one wins 3090ms
 ✓ test/confirm-expiry.test.ts > a confirm that waited for a lock until after the expiry time fails 342ms
 ✓ test/confirm-expiry.test.ts > an overdue hold cannot be confirmed or cancelled, even when no worker is running 33ms
 ✓ test/confirm-expiry.test.ts > cancel releases the seats at once, and only the owner can do it 57ms
      Tests  15 passed (15)
MUTATED
T2 winners: { confirm: 23, expiry: 27 }
 ✓ test/confirm-expiry.test.ts > T2: a confirm and an expiry at the same moment, 50 times: exactly one wins 6000ms
 × test/confirm-expiry.test.ts > a confirm that waited for a lock until after the expiry time fails 357ms
 ✓ test/confirm-expiry.test.ts > an overdue hold cannot be confirmed or cancelled, even when no worker is running 32ms
 ✓ test/confirm-expiry.test.ts > cancel releases the seats at once, and only the owner can do it 59ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected undefined to be 'HOLD_EXPIRED' // Object.is equality
      Tests  1 failed | 3 passed (4)
```

</details>

<details><summary>Tool: Bash: Tighten the T2 race, run it three times, then against copies without the lock</summary>

```
S=<scratch>; R="$PWD"; V="$R/node_modules/vitest/vitest.mjs"
node - <<'EOF'
const fs=require('fs');const f='apps/api/test/confirm-expiry.test.ts';let s=fs.readFileSync(f,'utf8');
const rep=(a,b)=>{if(!s.includes(a))throw new Error(a);s=s.replace(a,b)};
rep(`    await setExpiry(holdId, 25);

    // The confirm lands within about 12 ms of the expiry, on either side of it,
    // while two workers keep trying to expire the hold.
    const stop = Date.now() + 50;
`,`    // The hold expires while the confirm is running. The random part is set in
    // the database, because JavaScript timers are too coarse for a 1 ms window.
    await setExpiry(holdId, Math.random() * 8);

    const stop = Date.now() + 40;
`);
rep(`sleep(12 + Math.random() * 25).then(() => confirm(holdId, user)).then(`,`confirm(holdId, user).then(`);
fs.writeFileSync(f,s);
EOF
cat > "$S/mutate.sh" <<'EOF'
# usage: mutate.sh NAME FILE SED TEST  -> runs TEST on a broken copy, prints result
R="$1"; name="mut-$2.tmp"; cd "$R"; rm -rf "$name"; cp -r apps/api "$name"
before=$(md5sum < "$name/$3"); sed -i -E "$4" "$name/$3"
[ "$before" = "$(md5sum < "$name/$3")" ] && echo "$2: MUTATION DID NOT APPLY"
(cd "$name" && node "$R/node_modules/vitest/vitest.mjs" run --reporter=verbose $5 > "$0.$2.log" 2>&1)
rm -rf "$name"; echo "== $2"; grep -E '×|Tests |winners|AssertionError' "$0.$2.log" | sort -u | head -8
EOF
(cd apps/api && for i in 1 2 3; do node "$V" run --reporter=verbose test/confirm-expiry.test.ts; done 2>&1 | grep -E '×|Tests |winners')
for i in 1 2 3; do bash "$S/mutate.sh" "$R" nolock$i src/holds/holds.service.ts 's/(user_id = \$2) FOR UPDATE/\1/' test/confirm-expiry.test.ts & done; wait
```

</details>

<details><summary>Result</summary>

```
T2 winners: { confirm: 32, expiry: 18 }
      Tests  4 passed (4)
T2 winners: { confirm: 34, expiry: 16 }
      Tests  4 passed (4)
T2 winners: { confirm: 34, expiry: 16 }
      Tests  4 passed (4)
== nolock1
      Tests  1 failed | 3 passed (4)
 × test/confirm-expiry.test.ts > a confirm that waited for a lock until after the expiry time fails 348ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected undefined to be 'HOLD_EXPIRED' // Object.is equality
T2 winners: { confirm: 23, expiry: 27 }
== nolock2
      Tests  1 failed | 3 passed (4)
 × test/confirm-expiry.test.ts > a confirm that waited for a lock until after the expiry time fails 338ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected undefined to be 'HOLD_EXPIRED' // Object.is equality
T2 winners: { confirm: 28, expiry: 22 }
== nolock3
      Tests  1 failed | 3 passed (4)
 × test/confirm-expiry.test.ts > a confirm that waited for a lock until after the expiry time fails 348ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected undefined to be 'HOLD_EXPIRED' // Object.is equality
T2 winners: { confirm: 23, expiry: 27 }
```

</details>

<details><summary>Tool: Bash: Add the forced-order test, check it catches both broken versions, and commit</summary>

```
S=<scratch>; R="$PWD"
cat >> apps/api/test/confirm-expiry.test.ts <<'EOF'

// T2 depends on timing and can miss a bug that needs an exact order of steps.
// This test forces that order: the confirm has passed its checks but is not
// finished when the hold passes its expiry time and a worker looks for work.
test('an expiry cannot interrupt a confirm that is already in progress', async () => {
  const eventId = await newEvent(db.pool);
  const user = uniqueUser();
  const { holdId } = await createHold(eventId, user, ['A-1-1']);
  await setExpiry(holdId, 200);

  const blocker = await db.pool.connect();
  await blocker.query('BEGIN');
  await blocker.query(`SELECT 1 FROM seats WHERE event_id = $1 AND seat_id = 'A-1-1' FOR UPDATE`, [eventId]);
  const confirming = confirm(holdId, user).catch((error) => error); // stops at the locked seat
  await sleep(300); // now past the expiry time
  const expiring = workers[0]!.runOnce().catch((error) => error);
  await sleep(50);
  await blocker.query('COMMIT');
  blocker.release();

  expect(await confirming).toMatchObject({ seatIds: ['A-1-1'] });
  expect(await expiring).toBe(false);
  expect(await stateOf(holdId, eventId, ['A-1-1'])).toEqual({ hold: 'confirmed', bookings: 1, seats: ['booked'] });
});
EOF
(cd apps/api && node "$R/node_modules/vitest/vitest.mjs" run --reporter=verbose 2>&1 | grep -E '×|Tests |winners|Error') &
bash "$S/mutate.sh" "$R" nolock src/holds/holds.service.ts 's/(user_id = \$2) FOR UPDATE/\1/' test/confirm-expiry.test.ts &
bash "$S/mutate.sh" "$R" staleclock src/holds/holds.service.ts 's/clock_timestamp\(\) AS overdue/now() AS overdue/' test/confirm-expiry.test.ts &
wait; npm run typecheck -w apps/api | grep error
git add -A . ':!Shlenpower_Group_Seat_Booking_Task.md.html' && git status --short && git commit -q -m "Hold, confirm, cancel and expire seats, with T1 and T2

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
```

</details>

<details><summary>Result</summary>

```
T2 winners: { confirm: 27, expiry: 23 }
 × test/confirm-expiry.test.ts > an expiry cannot interrupt a confirm that is already in progress 408ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected true to be false // Object.is equality
      Tests  1 failed | 15 passed (16)
== staleclock
      Tests  2 failed | 3 passed (5)
 × test/confirm-expiry.test.ts > a confirm that waited for a lock until after the expiry time fails 344ms
 × test/confirm-expiry.test.ts > an expiry cannot interrupt a confirm that is already in progress 401ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected true to be false // Object.is equality
AssertionError: expected undefined to be 'HOLD_EXPIRED' // Object.is equality
T2 winners: { confirm: 35, expiry: 15 }
== nolock
      Tests  2 failed | 3 passed (5)
 × test/confirm-expiry.test.ts > a confirm that waited for a lock until after the expiry time fails 344ms
 × test/confirm-expiry.test.ts > an expiry cannot interrupt a confirm that is already in progress 408ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected true to be false // Object.is equality
AssertionError: expected undefined to be 'HOLD_EXPIRED' // Object.is equality
T2 winners: { confirm: 24, expiry: 26 }
M  apps/api/src/app.module.ts
M  apps/api/src/common/db.ts
A  apps/api/src/common/user-id.ts
A  apps/api/src/common/uuid.ts
A  apps/api/src/events/events.controller.ts
A  apps/api/src/events/events.service.ts
A  apps/api/src/holds/expiry.worker.ts
A  apps/api/src/holds/hold-seats.ts
A  apps/api/src/holds/holds.controller.ts
A  apps/api/src/holds/holds.service.ts
A  apps/api/src/worker-loop.ts
M  apps/api/src/worker.module.ts
M  apps/api/src/worker.ts
A  apps/api/test/confirm-expiry.test.ts
A  apps/api/test/helpers.ts
A  apps/api/test/holds.test.ts
A  apps/api/test/isolated-db.ts
A  apps/api/vitest.config.ts
M  docker-compose.yml
M  nginx/nginx.conf
?? Shlenpower_Group_Seat_Booking_Task.md.html
```

</details>

<details><summary>Tool: Bash: Fix the test, rerun real and broken versions, commit only if passing</summary>

```
S=<scratch>; R="$PWD"
node - <<'EOF'
const fs=require('fs');const f='apps/api/test/confirm-expiry.test.ts';let s=fs.readFileSync(f,'utf8');
const i=s.indexOf("test('an expiry cannot interrupt");
s=s.slice(0,i)+s.slice(i).replace("  const eventId","  while (await workers[0]!.runOnce()); // clear overdue holds left by other tests\n  const eventId");
fs.writeFileSync(f,s);
EOF
(cd apps/api && node "$R/node_modules/vitest/vitest.mjs" run --reporter=verbose > "$S/real.log" 2>&1; echo "exit $?" >> "$S/real.log") &
bash "$S/mutate.sh" "$R" nolock src/holds/holds.service.ts 's/(user_id = \$2) FOR UPDATE/\1/' test/confirm-expiry.test.ts &
bash "$S/mutate.sh" "$R" staleclock src/holds/holds.service.ts 's/clock_timestamp\(\) AS overdue/now() AS overdue/' test/confirm-expiry.test.ts &
wait; echo "== real"; grep -E '×|Tests |winners|Error|^exit' "$S/real.log"
grep -q '^exit 0' "$S/real.log" && git commit -qam "Fix a T2 companion test that picked up another test's hold

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" && git log --oneline | head -3
```

</details>

<details><summary>Result</summary>

```
== staleclock
      Tests  1 failed | 4 passed (5)
 × test/confirm-expiry.test.ts > a confirm that waited for a lock until after the expiry time fails 344ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected undefined to be 'HOLD_EXPIRED' // Object.is equality
T2 winners: { confirm: 42, expiry: 8 }
== nolock
      Tests  1 failed | 4 passed (5)
 × test/confirm-expiry.test.ts > a confirm that waited for a lock until after the expiry time fails 352ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected undefined to be 'HOLD_EXPIRED' // Object.is equality
T2 winners: { confirm: 30, expiry: 20 }
== real
T2 winners: { confirm: 30, expiry: 20 }
      Tests  16 passed (16)
exit 0
ba594c8 Fix a T2 companion test that picked up another test's hold
9ffb32f Hold, confirm, cancel and expire seats, with T1 and T2
b575d91 Add migrations and seed for the event and its 500 seats
```

</details>

<details><summary>Tool: Bash: Add the waitlist, offers and crash tests, redeploy and run all tests</summary>

```
S=<scratch>; R="$PWD"
cat > apps/api/src/waitlist/choose-seats.ts <<'EOF'
export interface AvailableSeat {
  seatId: string;
  row: number;
  number: number;
  status: 'free' | 'releasing';
}

/**
 * Picks seats for an offer: next to each other in one row when possible,
 * otherwise any. Released seats are preferred over seats already on sale.
 * Expects at least `count` seats.
 */
export function chooseSeats(available: AvailableSeat[], count: number): string[] {
  const seats = [...available].sort((a, b) => a.row - b.row || a.number - b.number);
  const released = (group: AvailableSeat[]) => group.filter((seat) => seat.status === 'releasing').length;

  let best: AvailableSeat[] | undefined;
  for (let i = 0; i + count <= seats.length; i++) {
    const group = seats.slice(i, i + count);
    const first = group[0]!;
    const adjacent = group.every((seat, k) => seat.row === first.row && seat.number === first.number + k);
    if (adjacent && (!best || released(group) > released(best))) best = group;
  }

  const anySeats = () => [...seats].sort((a, b) => released([b]) - released([a])).slice(0, count);
  return (best ?? anySeats()).map((seat) => seat.seatId);
}
EOF
cat > apps/api/src/waitlist/waitlist.worker.ts <<'EOF'
import { Injectable } from '@nestjs/common';
import { Db } from '../common/db.js';
import { giveSeats } from '../holds/hold-seats.js';
import { type AvailableSeat, chooseSeats } from './choose-seats.js';

@Injectable()
export class WaitlistWorker {
  constructor(private readonly db: Db) {}

  /**
   * R7: takes one section that has released seats and does one step for it:
   * either one offer, or putting the seats back on sale because no entry fits.
   * Returns false when there is nothing to do.
   *
   * The 'releasing' seats are the to-do list, so there is no separate queue
   * that could lose or repeat a job. If a worker crashes, Postgres undoes the
   * whole step and the seats are still 'releasing' for the next worker (R10).
   */
  runOnce(): Promise<boolean> {
    return this.db.transaction(async (tx) => {
      // Only one worker at a time allocates a section, which keeps the queue in order.
      const { rows: sections } = await tx.query<{ eventId: string; section: string }>(
        `SELECT event_id AS "eventId", section FROM sections sec
         WHERE EXISTS (SELECT 1 FROM seats s
                       WHERE s.event_id = sec.event_id AND s.section = sec.section AND s.status = 'releasing')
         LIMIT 1 FOR UPDATE SKIP LOCKED`,
      );
      if (!sections[0]) return false;
      const { eventId, section } = sections[0];

      const { rows: seats } = await tx.query<AvailableSeat>(
        `SELECT seat_id AS "seatId", row, number, status FROM seats
         WHERE event_id = $1 AND section = $2 AND status IN ('free', 'releasing')
         ORDER BY seat_id FOR UPDATE`,
        [eventId, section],
      );
      // Another worker finished this section just before we locked it.
      if (!seats.some((seat) => seat.status === 'releasing')) return true;

      // A user who already has an active hold is skipped but keeps their place (R2).
      const { rows: entries } = await tx.query<{ id: string; userId: string; count: number }>(
        `SELECT id, user_id AS "userId", count FROM waitlist_entries w
         WHERE event_id = $1 AND section = $2 AND status = 'waiting' AND count <= $3
           AND NOT EXISTS (SELECT 1 FROM holds h
                           WHERE h.event_id = w.event_id AND h.user_id = w.user_id AND h.status = 'active')
         ORDER BY seq LIMIT 1 FOR UPDATE`,
        [eventId, section, seats.length],
      );
      const entry = entries[0];
      if (!entry) {
        await tx.query(
          `UPDATE seats SET status = 'free' WHERE event_id = $1 AND section = $2 AND status = 'releasing'
             AND seat_id = ANY($3)`,
          [eventId, section, seats.map((seat) => seat.seatId)],
        );
        return true;
      }

      const offer = await giveSeats(tx, {
        eventId,
        userId: entry.userId,
        seatIds: chooseSeats(seats, entry.count),
        fromWaitlist: true,
      });
      // null: the user took another hold a moment ago. The next step will skip them.
      if (offer) {
        await tx.query(`UPDATE waitlist_entries SET status = 'offered', hold_id = $2 WHERE id = $1`, [
          entry.id,
          offer.holdId,
        ]);
      }
      return true;
    });
  }
}
EOF
cat > apps/api/src/waitlist/waitlist.service.ts <<'EOF'
import { Injectable } from '@nestjs/common';
import { Db } from '../common/db.js';
import { ApiError } from '../common/errors.js';
import { isUuid } from '../common/uuid.js';

const MAX_SEATS = 6;

@Injectable()
export class WaitlistService {
  constructor(private readonly db: Db) {}

  async join(eventId: string, userId: string, body: unknown) {
    const { section, count } = (body ?? {}) as { section?: unknown; count?: unknown };
    if (!Number.isInteger(count) || (count as number) < 1 || (count as number) > MAX_SEATS) {
      throw new ApiError('INVALID_REQUEST', `count must be a whole number from 1 to ${MAX_SEATS}`);
    }

    const { rows: events } = await this.db.pool.query<{ sections: string[] }>(
      `SELECT ARRAY(SELECT section FROM sections WHERE event_id = events.id) AS sections FROM events WHERE id = $1`,
      [eventId],
    );
    if (!events[0]) throw new ApiError('EVENT_NOT_FOUND', 'This event does not exist');
    if (typeof section !== 'string' || !events[0].sections.includes(section)) {
      throw new ApiError('INVALID_REQUEST', 'This section does not exist');
    }

    const { rows } = await this.db.pool.query<{ entryId: string }>(
      `INSERT INTO waitlist_entries (event_id, section, user_id, count) VALUES ($1, $2, $3, $4)
       ON CONFLICT (event_id, section, user_id) WHERE status = 'waiting' DO NOTHING
       RETURNING id AS "entryId"`,
      [eventId, section, userId, count],
    );
    if (!rows[0]) {
      throw new ApiError('ALREADY_ON_WAITLIST', `You are already on the waitlist for section ${section}`);
    }
    const entry = (await this.list(userId)).find((item) => item.entryId === rows[0]!.entryId);
    // The entry can already be 'offered' if a worker was very quick.
    return { entryId: rows[0].entryId, section, count, status: 'waiting', position: entry?.position ?? 1 };
  }

  async leave(entryId: string, userId: string): Promise<void> {
    const notFound = new ApiError('ENTRY_NOT_FOUND', 'This waitlist entry does not exist');
    if (!isUuid(entryId)) throw notFound;
    const { rowCount } = await this.db.pool.query(
      `UPDATE waitlist_entries SET status = 'cancelled' WHERE id = $1 AND user_id = $2 AND status = 'waiting'`,
      [entryId, userId],
    );
    if (rowCount) return;

    const { rows } = await this.db.pool.query<{ status: string }>(
      'SELECT status FROM waitlist_entries WHERE id = $1 AND user_id = $2',
      [entryId, userId],
    );
    if (!rows[0]) throw notFound;
    if (rows[0].status === 'offered') {
      throw new ApiError('ENTRY_NOT_ACTIVE', 'This entry already has an offer. Cancel the hold instead');
    }
  }

  /** Position 1 is the front of the section's queue. Only waiting entries have one. */
  async list(userId: string) {
    const { rows } = await this.db.pool.query<{ entryId: string; position: number | null }>(
      `SELECT id AS "entryId", event_id AS "eventId", section, count, status,
              CASE WHEN status = 'waiting' THEN
                (SELECT count(*)::int FROM waitlist_entries ahead
                 WHERE ahead.event_id = w.event_id AND ahead.section = w.section
                   AND ahead.status = 'waiting' AND ahead.seq <= w.seq)
              END AS position
       FROM waitlist_entries w
       WHERE user_id = $1 AND status <> 'cancelled'
       ORDER BY seq`,
      [userId],
    );
    return rows;
  }
}
EOF
cat > apps/api/src/waitlist/waitlist.controller.ts <<'EOF'
import { Body, Controller, Delete, HttpCode, Param, Post } from '@nestjs/common';
import { UserId } from '../common/user-id.js';
import { WaitlistService } from './waitlist.service.js';

@Controller()
export class WaitlistController {
  constructor(private readonly waitlist: WaitlistService) {}

  @Post('events/:eventId/waitlist')
  join(@UserId() userId: string, @Param('eventId') eventId: string, @Body() body: unknown) {
    return this.waitlist.join(eventId, userId, body);
  }

  @Delete('waitlist/:entryId')
  @HttpCode(204)
  leave(@UserId() userId: string, @Param('entryId') entryId: string) {
    return this.waitlist.leave(entryId, userId);
  }
}
EOF
cat > apps/api/src/me.controller.ts <<'EOF'
import { Controller, Get } from '@nestjs/common';
import { Db } from './common/db.js';
import { UserId } from './common/user-id.js';
import { WaitlistService } from './waitlist/waitlist.service.js';

@Controller('me')
export class MeController {
  constructor(
    private readonly db: Db,
    private readonly waitlist: WaitlistService,
  ) {}

  @Get()
  async me(@UserId() userId: string) {
    const [holds, bookings, waitlist] = await Promise.all([
      // Always one row, so the server's time is known even without a hold.
      this.db.pool.query(
        `SELECT clock.now AS "serverTime", h.id AS "holdId", h.expires_at AS "expiresAt",
                h.from_waitlist AS "fromWaitlist",
                ARRAY(SELECT seat_id FROM hold_seats WHERE hold_id = h.id ORDER BY seat_id) AS "seatIds"
         FROM (SELECT clock_timestamp() AS now) clock
         LEFT JOIN holds h ON h.user_id = $1 AND h.status = 'active' AND h.expires_at > clock.now
         ORDER BY h.created_at DESC LIMIT 1`,
        [userId],
      ),
      this.db.pool.query(
        `SELECT id AS "bookingId", event_id AS "eventId", created_at AS "createdAt",
                ARRAY(SELECT seat_id FROM hold_seats WHERE hold_id = b.hold_id ORDER BY seat_id) AS "seatIds"
         FROM bookings b WHERE user_id = $1 ORDER BY created_at`,
        [userId],
      ),
      this.waitlist.list(userId),
    ]);
    const { serverTime, ...hold } = holds.rows[0];
    return { activeHold: hold.holdId ? hold : null, bookings: bookings.rows, waitlist, serverTime };
  }
}
EOF
node - <<'EOF'
const fs=require('fs');
const edit=(f,pairs)=>{let s=fs.readFileSync(f,'utf8');for(const [a,b] of pairs){if(!s.includes(a))throw new Error(f+': '+a);s=s.replace(a,b)}fs.writeFileSync(f,s)};
edit('apps/api/src/app.module.ts',[['HoldsController],','HoldsController, WaitlistController, MeController],'],['HoldsService]','HoldsService, WaitlistService]'],["\n@Module","import { MeController } from './me.controller.js';\nimport { WaitlistController } from './waitlist/waitlist.controller.js';\nimport { WaitlistService } from './waitlist/waitlist.service.js';\n\n@Module"]]);
edit('apps/api/src/worker.module.ts',[["import { WorkerLoop","import { WaitlistWorker } from './waitlist/waitlist.worker.js';\nimport { WorkerLoop"],['@Module({ providers: [{ provide: Db, useFactory: () => Db.connect() }, ExpiryWorker, WorkerLoop] })',`@Module({
  providers: [{ provide: Db, useFactory: () => Db.connect() }, ExpiryWorker, WaitlistWorker, WorkerLoop],
})`]]);
edit('apps/api/src/worker-loop.ts',[["\nconst POLL","import { WaitlistWorker } from './waitlist/waitlist.worker.js';\n\nconst POLL"],["constructor(private readonly expiry: ExpiryWorker) {}",`constructor(
    private readonly expiry: ExpiryWorker,
    private readonly waitlist: WaitlistWorker,
  ) {}`],["      await this.drain(() => this.expiry.runOnce());\n","      await this.drain(() => this.expiry.runOnce());\n      await this.drain(() => this.waitlist.runOnce());\n"]]);
EOF
cat > apps/api/test/worker-process.ts <<'EOF'
/**
 * Runs the real worker loop in its own process, for the crash test.
 * With CRASH_AFTER_WRITE=n the process kills itself right after the n-th
 * database write, without any chance to clean up.
 */
import { Db } from '../src/common/db.js';
import { ExpiryWorker } from '../src/holds/expiry.worker.js';
import { WaitlistWorker } from '../src/waitlist/waitlist.worker.js';
import { WorkerLoop } from '../src/worker-loop.js';

const crashAfterWrite = Number(process.env.CRASH_AFTER_WRITE ?? 0);

class CrashingDb extends Db {
  private writes = 0;

  override transaction<T>(work: Parameters<Db['transaction']>[0]): Promise<T> {
    return super.transaction(async (tx) => {
      const watched = new Proxy(tx, {
        get: (target, property) => {
          if (property !== 'query') return Reflect.get(target, property);
          return async (sql: string, values?: unknown[]) => {
            const result = await target.query(sql, values);
            if (/^\s*(INSERT|UPDATE|DELETE)/i.test(sql) && ++this.writes === crashAfterWrite) {
              process.stdout.write(`crashing after: ${sql.trim().split('\n')[0]}\n`, () =>
                process.kill(process.pid, 'SIGKILL'),
              );
              await new Promise(() => {}); // do nothing more until the kill arrives
            }
            return result;
          };
        },
      });
      return work(watched) as Promise<T>;
    });
  }
}

const db = new CrashingDb(Db.connect().pool);
new WorkerLoop(new ExpiryWorker(db), new WaitlistWorker(db)).onApplicationBootstrap();
EOF
cat > apps/api/test/waitlist-crash.test.ts <<'EOF'
import { type ChildProcess, spawn } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { newEvent } from './helpers.js';
import { useIsolatedDb } from './isolated-db.js';

const { db, url } = useIsolatedDb();

function startWorker(crashAfterWrite = 0): ChildProcess {
  return spawn(
    process.execPath,
    ['--import', 'tsx', fileURLToPath(new URL('./worker-process.ts', import.meta.url))],
    {
      env: { ...process.env, DATABASE_URL: url, CRASH_AFTER_WRITE: String(crashAfterWrite) },
      stdio: ['ignore', 'pipe', 'inherit'],
    },
  );
}

async function countOf(sql: string, eventId: string): Promise<number> {
  return (await db.pool.query<{ n: number }>(sql, [eventId])).rows[0]!.n;
}
const releasing = (eventId: string) =>
  countOf(`SELECT count(*)::int AS n FROM seats WHERE event_id = $1 AND status = 'releasing'`, eventId);
const offers = (eventId: string) =>
  countOf(`SELECT count(*)::int AS n FROM holds WHERE event_id = $1 AND from_waitlist`, eventId);

// One offer makes 4 writes: the hold, its seat list, the seats, the entry.
test.each([1, 2, 3, 4])('T3: a worker is killed after write %i of an offer, then workers restart', async (write) => {
  const eventId = await newEvent(db.pool);
  // 8 released seats in section B, and 5 people waiting for 2 seats each. The rest is booked.
  await db.pool.query(
    `WITH owner AS (
       INSERT INTO holds (event_id, user_id, status, created_at, expires_at)
       VALUES ($1, 'owner', 'confirmed', now(), now()) RETURNING id)
     UPDATE seats SET status = CASE WHEN row = 1 AND number <= 8 THEN 'releasing' ELSE 'booked' END,
                      hold_id = CASE WHEN row = 1 AND number <= 8 THEN NULL ELSE (SELECT id FROM owner) END
     WHERE event_id = $1 AND section = 'B'`,
    [eventId],
  );
  for (let i = 1; i <= 5; i++) {
    await db.pool.query(
      `INSERT INTO waitlist_entries (event_id, section, user_id, count) VALUES ($1, 'B', $2, 2)`,
      [eventId, `waiting-${i}`],
    );
  }

  const crashing = startWorker(write);
  let output = '';
  crashing.stdout!.on('data', (data) => (output += data));
  await once(crashing, 'exit');
  expect(output).toContain('crashing after');

  // Nothing of the unfinished offer was saved.
  expect(await offers(eventId)).toBe(0);
  expect(await releasing(eventId)).toBe(8);

  const workers = [startWorker(), startWorker()];
  try {
    for (let i = 0; i < 200 && (await releasing(eventId)) > 0; i++) await sleep(50);
    await sleep(600); // one more polling round, to catch a second offer
  } finally {
    await Promise.all(workers.map((worker) => (worker.kill('SIGKILL'), once(worker, 'exit'))));
  }

  const { rows: entries } = await db.pool.query(
    `SELECT w.user_id AS "user", w.status, w.hold_id AS "holdId",
            (SELECT count(*)::int FROM holds h WHERE h.event_id = w.event_id AND h.user_id = w.user_id) AS holds,
            ARRAY(SELECT seat_id FROM seats s WHERE s.hold_id = w.hold_id ORDER BY seat_id) AS seats
     FROM waitlist_entries w WHERE event_id = $1 ORDER BY seq`,
    [eventId],
  );
  // The first four in the queue got one offer each. The fifth is still waiting.
  expect(entries.map((e) => [e.status, e.holds, e.seats.length])).toEqual([
    ['offered', 1, 2],
    ['offered', 1, 2],
    ['offered', 1, 2],
    ['offered', 1, 2],
    ['waiting', 0, 0],
  ]);
  const offeredSeats = entries.flatMap((e) => e.seats);
  expect(new Set(offeredSeats).size).toBe(8);
  // The history also shows no seat that was ever offered twice.
  const history = `SELECT count(*)::int AS n FROM hold_seats JOIN holds ON holds.id = hold_id WHERE event_id = $1`;
  expect(await countOf(history, eventId)).toBe(8);
});
EOF
cat > apps/api/test/waitlist.test.ts <<'EOF'
import { setTimeout as sleep } from 'node:timers/promises';
import { expect, test } from 'vitest';
import { type AvailableSeat, chooseSeats } from '../src/waitlist/choose-seats.js';
import { HoldsService } from '../src/holds/holds.service.js';
import { ExpiryWorker } from '../src/holds/expiry.worker.js';
import { WaitlistService } from '../src/waitlist/waitlist.service.js';
import { WaitlistWorker } from '../src/waitlist/waitlist.worker.js';
import { api, hold, newEvent, uniqueUser } from './helpers.js';
import { useIsolatedDb } from './isolated-db.js';

const { db } = useIsolatedDb();
const holds = new HoldsService();
const waitlist = new WaitlistService(db);
const [worker, worker2] = [new WaitlistWorker(db), new WaitlistWorker(db)];
const drain = async (w = worker) => { while (await w.runOnce()); };

const createHold = (eventId: string, user: string, seatIds: string[]) =>
  db.transaction((tx) => holds.create(tx, eventId, user, seatIds));
const cancel = (holdId: string, user: string) => db.transaction((tx) => holds.cancel(tx, holdId, user));
const join = (eventId: string, user: string, count: number, section = 'B') =>
  waitlist.join(eventId, user, { section, count });

/** Books every seat of section B except the listed ones, which stay free. */
const bookAllExcept = (eventId: string, free: string[]) =>
  db.pool.query(
    `WITH owner AS (
       INSERT INTO holds (event_id, user_id, status, created_at, expires_at)
       VALUES ($1, 'owner', 'confirmed', now(), now()) RETURNING id)
     UPDATE seats SET status = 'booked', hold_id = (SELECT id FROM owner)
     WHERE event_id = $1 AND section = 'B' AND NOT seat_id = ANY($2)`,
    [eventId, free],
  );

const seatStatus = async (eventId: string, seatIds: string[]) => {
  const { rows } = await db.pool.query(
    'SELECT status FROM seats WHERE event_id = $1 AND seat_id = ANY($2) ORDER BY row, number', [eventId, seatIds]);
  return rows.map((row) => row.status);
};
const offeredTo = async (eventId: string) => {
  const { rows } = await db.pool.query(
    `SELECT user_id, ARRAY(SELECT seat_id FROM hold_seats WHERE hold_id = h.id ORDER BY seat_id) AS seats
     FROM holds h WHERE event_id = $1 AND from_waitlist ORDER BY created_at`, [eventId]);
  return rows.map((row) => [row.user_id, ...row.seats]);
};

test('without a waitlist, released seats are free at once', async () => {
  const eventId = await newEvent(db.pool);
  const { holdId } = await createHold(eventId, 'ali', ['B-1-1', 'C-1-1']);
  await join(eventId, 'sara', 1, 'C');
  await cancel(holdId, 'ali');
  // Each section is decided on its own: nobody waits for B, Sara waits for C.
  expect(await seatStatus(eventId, ['B-1-1'])).toEqual(['free']);
  expect(await seatStatus(eventId, ['C-1-1'])).toEqual(['releasing']);
});

test('with a waitlist, released seats are reserved for it, also after an expiry', async () => {
  const eventId = await newEvent(db.pool);
  await bookAllExcept(eventId, ['B-1-1', 'B-1-2']);
  const { holdId } = await createHold(eventId, 'ali', ['B-1-1', 'B-1-2']);
  await join(eventId, 'sara', 2);
  await db.pool.query('UPDATE holds SET expires_at = now() WHERE id = $1', [holdId]);
  await new ExpiryWorker(db).runOnce();

  await expect(createHold(eventId, 'quick', ['B-1-1'])).rejects.toMatchObject({ code: 'SEAT_UNAVAILABLE' });
  await drain();
  expect(await offeredTo(eventId)).toEqual([['sara', 'B-1-1', 'B-1-2']]);
  const offer = await db.pool.query(
    `SELECT extract(epoch FROM expires_at - created_at)::int AS seconds FROM holds WHERE event_id = $1 AND from_waitlist`,
    [eventId],
  );
  expect(offer.rows[0].seconds).toBe(600);
});

test('the first entry that fits gets the offer, in the order people joined', async () => {
  const eventId = await newEvent(db.pool);
  const seats = ['B-1-1', 'B-1-2', 'B-1-3'];
  await bookAllExcept(eventId, seats);
  const { holdId } = await createHold(eventId, 'ali', seats);
  await join(eventId, 'needs-four', 4);
  await join(eventId, 'needs-two', 2);
  await join(eventId, 'needs-two-later', 2);
  await join(eventId, 'needs-one', 1);
  await cancel(holdId, 'ali');
  await Promise.all([drain(worker), drain(worker2)]);

  expect(await offeredTo(eventId)).toEqual([['needs-two', 'B-1-1', 'B-1-2'], ['needs-one', 'B-1-3']]);
});

test('if no entry fits, the seats go back on sale', async () => {
  const eventId = await newEvent(db.pool);
  await bookAllExcept(eventId, ['B-1-1']);
  const { holdId } = await createHold(eventId, 'ali', ['B-1-1']);
  const entry = await join(eventId, 'needs-two', 2);
  await cancel(holdId, 'ali');
  await drain();
  expect(await seatStatus(eventId, ['B-1-1'])).toEqual(['free']);
  expect((await waitlist.list('needs-two')).find((e) => e.entryId === entry.entryId)).toMatchObject({ position: 1 });
});

test('a waiting user with an active hold is skipped and keeps their place', async () => {
  const eventId = await newEvent(db.pool);
  await bookAllExcept(eventId, ['B-1-1']);
  const { holdId } = await createHold(eventId, 'ali', ['B-1-1']);
  await createHold(eventId, 'busy', ['A-1-1']);
  await join(eventId, 'busy', 1);
  await join(eventId, 'next', 1);
  await cancel(holdId, 'ali');
  await drain();
  expect(await offeredTo(eventId)).toEqual([['next', 'B-1-1']]);
  expect((await waitlist.list('busy')).find((e) => e.position)).toMatchObject({ status: 'waiting', position: 1 });
});

test('an offer that is not used goes to the next person, and nobody gets two', async () => {
  const eventId = await newEvent(db.pool);
  await bookAllExcept(eventId, ['B-1-1']);
  const { holdId } = await createHold(eventId, 'ali', ['B-1-1']);
  await join(eventId, 'first', 1);
  await join(eventId, 'second', 1);
  await cancel(holdId, 'ali');
  await drain();
  await db.pool.query(`UPDATE holds SET expires_at = now() WHERE event_id = $1 AND status = 'active'`, [eventId]);
  while (await new ExpiryWorker(db).runOnce());
  await drain();
  expect(await offeredTo(eventId)).toEqual([['first', 'B-1-1'], ['second', 'B-1-1']]);
});

test('seats are chosen next to each other, preferring released ones', () => {
  const seat = (row: number, number: number, status: AvailableSeat['status'] = 'releasing') =>
    ({ seatId: `B-${row}-${number}`, row, number, status });
  expect(chooseSeats([seat(1, 1), seat(1, 3), seat(2, 9), seat(2, 10)], 2)).toEqual(['B-2-9', 'B-2-10']);
  expect(chooseSeats([seat(1, 1, 'free'), seat(1, 2, 'free'), seat(3, 4), seat(3, 5)], 2)).toEqual(['B-3-4', 'B-3-5']);
  expect(chooseSeats([seat(1, 10), seat(2, 1)], 2)).toEqual(['B-1-10', 'B-2-1']); // different rows
  expect(chooseSeats([seat(1, 1, 'free'), seat(2, 5)], 1)).toEqual(['B-2-5']);
});

test('through the API: join, get an offer from a running worker, confirm it', async () => {
  const eventId = await newEvent(); // in the database of the running services
  const [ali, sara] = [uniqueUser('ali'), uniqueUser('sara')];
  const { body: aliHold } = await hold(ali, eventId, ['B-1-1', 'B-1-2']);

  const joined = await api(sara, 'POST', `/events/${eventId}/waitlist`, { section: 'B', count: 2 });
  expect(joined.status).toBe(201);
  expect(joined.body).toMatchObject({ section: 'B', count: 2, status: 'waiting', position: 1 });
  const again = await api(sara, 'POST', `/events/${eventId}/waitlist`, { section: 'B', count: 1 });
  expect([again.status, again.body.error.code]).toEqual([409, 'ALREADY_ON_WAITLIST']);
  for (const bad of [{ section: 'Z', count: 1 }, { section: 'B', count: 7 }, { section: 'B', count: 1.5 }, {}]) {
    expect((await api(sara, 'POST', `/events/${eventId}/waitlist`, bad)).status).toBe(400);
  }

  expect((await api(ali, 'DELETE', `/holds/${aliHold.holdId}`)).status).toBe(204);
  let me = (await api(sara, 'GET', '/me')).body;
  for (let i = 0; i < 40 && !me.activeHold; i++) {
    await sleep(50);
    me = (await api(sara, 'GET', '/me')).body;
  }
  expect(me.activeHold).toMatchObject({ fromWaitlist: true, seatIds: ['B-1-1', 'B-1-2'] });
  expect(me.waitlist).toMatchObject([{ entryId: joined.body.entryId, status: 'offered', position: null }]);
  expect((await api(sara, 'DELETE', `/waitlist/${joined.body.entryId}`)).status).toBe(409);

  const booked = await api(sara, 'POST', `/holds/${me.activeHold.holdId}/confirm`);
  expect(booked.status).toBe(200);
  me = (await api(sara, 'GET', '/me')).body;
  expect(me).toMatchObject({ activeHold: null, bookings: [{ bookingId: booked.body.bookingId, seatIds: ['B-1-1', 'B-1-2'] }] });
});

test('leaving the waitlist moves the others up', async () => {
  const eventId = await newEvent();
  const [ali, sara] = [uniqueUser('ali'), uniqueUser('sara')];
  const path = `/events/${eventId}/waitlist`;
  const first = await api(ali, 'POST', path, { section: 'A', count: 1 });
  const second = await api(sara, 'POST', path, { section: 'A', count: 1 });
  expect(second.body.position).toBe(2);
  expect((await api(sara, 'DELETE', `/waitlist/${first.body.entryId}`)).status).toBe(404);
  expect((await api(ali, 'DELETE', `/waitlist/${first.body.entryId}`)).status).toBe(204);
  expect((await api(sara, 'GET', '/me')).body.waitlist[0].position).toBe(1);
});
EOF
npm run typecheck -w apps/api 2>&1 | grep error
docker compose up -d --build --wait api1 api2 worker1 worker2 2>&1 | grep -iE 'error|unhealthy'
(cd apps/api && node "$R/node_modules/vitest/vitest.mjs" run --reporter=verbose > "$S/real.log" 2>&1; echo "exit $?" >> "$S/real.log"); grep -E '✓|×|Tests |winners|Error|crash|^exit|Duration' "$S/real.log"
```

</details>

<details><summary>Result</summary>

```
stdout | test/waitlist-crash.test.ts
 × test/holds.test.ts > T1: 200 users want the same seat at the same moment, exactly one gets it 317ms
 × test/holds.test.ts > users asking for overlapping seats in different orders never deadlock or share a seat 57ms
 × test/holds.test.ts > a hold is all or nothing and lasts 10 minutes 61ms
 × test/holds.test.ts > a user has at most one active hold, even with simultaneous requests 27ms
 × test/holds.test.ts > rejects invalid seats: no seats 26ms
 × test/holds.test.ts > rejects invalid seats: more than 6 28ms
 × test/holds.test.ts > rejects invalid seats: unknown seat 21ms
 × test/holds.test.ts > rejects invalid seats: duplicates 20ms
 × test/holds.test.ts > rejects invalid seats: not a list 21ms
 × test/holds.test.ts > rejects invalid seats: not strings 24ms
 × test/holds.test.ts > needs a valid user id and an existing event 19ms
 ✓ test/waitlist.test.ts > without a waitlist, released seats are free at once 90ms
 ✓ test/waitlist.test.ts > with a waitlist, released seats are reserved for it, also after an expiry 91ms
 ✓ test/waitlist.test.ts > the first entry that fits gets the offer, in the order people joined 93ms
 ✓ test/waitlist.test.ts > if no entry fits, the seats go back on sale 70ms
 ✓ test/waitlist.test.ts > a waiting user with an active hold is skipped and keeps their place 79ms
 ✓ test/waitlist.test.ts > an offer that is not used goes to the next person, and nobody gets two 84ms
 ✓ test/waitlist.test.ts > seats are chosen next to each other, preferring released ones 1ms
 × test/waitlist.test.ts > through the API: join, get an offer from a running worker, confirm it 60ms
 × test/waitlist.test.ts > leaving the waitlist moves the others up 28ms
 ✓ test/waitlist-crash.test.ts > T3: a worker is killed after write 1 of an offer, then workers restart 2552ms
T2 winners: { confirm: 23, expiry: 27 }
 ✓ test/confirm-expiry.test.ts > T2: a confirm and an expiry at the same moment, 50 times: exactly one wins 2644ms
 ✓ test/confirm-expiry.test.ts > a confirm that waited for a lock until after the expiry time fails 344ms
 ✓ test/confirm-expiry.test.ts > an overdue hold cannot be confirmed or cancelled, even when no worker is running 34ms
 ✓ test/confirm-expiry.test.ts > cancel releases the seats at once, and only the owner can do it 68ms
 ✓ test/confirm-expiry.test.ts > an expiry cannot interrupt a confirm that is already in progress 427ms
 ✓ test/waitlist-crash.test.ts > T3: a worker is killed after write 2 of an offer, then workers restart 1991ms
 ✓ test/waitlist-crash.test.ts > T3: a worker is killed after write 3 of an offer, then workers restart 1931ms
 ✓ test/waitlist-crash.test.ts > T3: a worker is killed after write 4 of an offer, then workers restart 1927ms
⎯⎯⎯⎯⎯⎯ Failed Tests 13 ⎯⎯⎯⎯⎯⎯⎯
SyntaxError: Unexpected token '<', "<html>
SyntaxError: Unexpected token '<', "<html>
SyntaxError: Unexpected token '<', "<html>
SyntaxError: Unexpected token '<', "<html>
SyntaxError: Unexpected token '<', "<html>
SyntaxError: Unexpected token '<', "<html>
SyntaxError: Unexpected token '<', "<html>
SyntaxError: Unexpected token '<', "<html>
      Tests  13 failed | 16 passed (29)
   Duration  8.92s (tests 92%, import 6%, transform 1%)
exit 1
```

</details>

### Claude

T3 passes at all four crash points. Every HTTP test got an HTML page from nginx, so the fault is in the proxy or the API startup.

<details><summary>Tool: Bash: Check the proxy response and container logs</summary>

```
curl -si localhost:8080/health | head -12; docker compose ps -a --format '{{.Name}} {{.Status}}'; docker compose logs --tail 5 nginx api1; for i in 1 2 3; do sleep 1; curl -s -o /dev/null -w '%{http_code} ' localhost:8080/health; done
```

</details>

<details><summary>Result</summary>

```
HTTP/1.1 200 OK
Server: nginx/1.29.8
Date: Wed, 30 Dec 2026 19:43:42 GMT
Content-Type: application/json; charset=utf-8
Content-Length: 44
Connection: keep-alive
X-Powered-By: Express
Access-Control-Allow-Origin: *
Access-Control-Expose-Headers: Retry-After,X-Instance-Id
X-Instance-Id: api2
ETag: W/"2c-N7XP/HBZOeeEh/xsjEEkTZPsgiM"

seat-booking-api1-1 Up 15 seconds (healthy)
seat-booking-api2-1 Up 15 seconds (healthy)
seat-booking-migrate-1 Exited (0) 16 seconds ago
seat-booking-nginx-1 Up 3 minutes
seat-booking-postgres-1 Up 3 minutes (healthy)
seat-booking-redis-1 Up 3 minutes (healthy)
seat-booking-web-1 Up 7 minutes
seat-booking-worker1-1 Up 15 seconds
seat-booking-worker2-1 Up 16 seconds
nginx-1  | 2026/12/30 19:43:31 [error] 22#22: *1110 no live upstreams while connecting to upstream, client: 172.19.0.1, server: , request: "POST /events/test-7a87429a-ec2e-4e06-b75c-898ef6ed88fa/holds HTTP/1.1", upstream: "http://api/events/test-7a87429a-ec2e-4e06-b75c-898ef6ed88fa/holds", host: "localhost:8080"
nginx-1  | 2026/12/30 19:43:31 [error] 22#22: *1110 no live upstreams while connecting to upstream, client: 172.19.0.1, server: , request: "POST /events/test-717ef06b-a1b7-4738-a3ca-ebddc9d388fd/holds HTTP/1.1", upstream: "http://api/events/test-717ef06b-a1b7-4738-a3ca-ebddc9d388fd/holds", host: "localhost:8080"
nginx-1  | 2026/12/30 19:43:31 [error] 22#22: *1110 no live upstreams while connecting to upstream, client: 172.19.0.1, server: , request: "POST /events/test-e36c3879-1bfb-4571-a34d-73930fb7a530/holds HTTP/1.1", upstream: "http://api/events/test-e36c3879-1bfb-4571-a34d-73930fb7a530/holds", host: "localhost:8080"
api1-1   | API api1 is listening on port 3001
nginx-1  | 2026/12/30 19:43:31 [error] 22#22: *1526 no live upstreams while connecting to upstream, client: 172.19.0.1, server: , request: "POST /events/test-cd2e58aa-4cc8-4260-a3b3-b76075bd13f1/holds HTTP/1.1", upstream: "http://api/events/test-cd2e58aa-4cc8-4260-a3b3-b76075bd13f1/holds", host: "localhost:8080"
nginx-1  | 2026/12/30 19:43:31 [error] 22#22: *1526 no live upstreams while connecting to upstream, client: 172.19.0.1, server: , request: "POST /events/test-005bd66e-752e-40ec-90b8-5165ca9ac225/waitlist HTTP/1.1", upstream: "http://api/events/test-005bd66e-752e-40ec-90b8-5165ca9ac225/waitlist", host: "localhost:8080"
200
200
200
```

</details>

<details><summary>Tool: Bash: Fix the proxy, simulate a rebuild, run real and broken versions, commit if passing</summary>

```
S=<scratch>; R="$PWD"
sed -i 's/server api\([12]\):3001 resolve;/server api\1:3001 resolve max_fails=0;/; s|^    location / {|    location / {\n      # If one instance is unreachable, try the other one quickly.\n      proxy_connect_timeout 2s;|' nginx/nginx.conf
sed -i 's|  # Look the APIs up again.*|  # Look the APIs up again when they are rebuilt and get a new address.\n  # max_fails=0: keep trying an instance after a failure, instead of a 10 second ban.|' nginx/nginx.conf
docker compose restart nginx 2>&1 | tail -1
# simulate a rebuild: both APIs get recreated behind a running nginx
docker compose up -d --force-recreate --no-deps --wait api1 api2 2>&1 | grep -iE 'error|unhealthy'
for i in $(seq 8); do curl -s -m 5 -o /dev/null -w '%{http_code} ' localhost:8080/health; sleep .4; done; echo
(cd apps/api && node "$R/node_modules/vitest/vitest.mjs" run --reporter=verbose > "$S/real.log" 2>&1; echo "exit $?" >> "$S/real.log") &
bash "$S/mutate.sh" "$R" nosectionlock src/waitlist/waitlist.worker.ts 's/LIMIT 1 FOR UPDATE SKIP LOCKED/LIMIT 1/' "test/waitlist.test.ts test/waitlist-crash.test.ts" &
bash "$S/mutate.sh" "$R" notx src/common/db.ts "s/await tx.query\('BEGIN'\);//" "test/waitlist-crash.test.ts" &
wait; echo "== real"; grep -E '×|Tests |Error|^exit' "$S/real.log"
grep -q '^exit 0' "$S/real.log" && git add -A . ':!Shlenpower_Group_Seat_Booking_Task.md.html' && git commit -qm "Offer released seats to the waitlist, with T3 crash tests

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" && echo committed
```

</details>

<details><summary>Result</summary>

```
Container seat-booking-nginx-1 Started
200 200 200 200 200 200 200 200
== notx
      Tests  4 failed (4)
 × test/waitlist-crash.test.ts > T3: a worker is killed after write 1 of an offer, then workers restart 1214ms
 × test/waitlist-crash.test.ts > T3: a worker is killed after write 2 of an offer, then workers restart 2680ms
 × test/waitlist-crash.test.ts > T3: a worker is killed after write 3 of an offer, then workers restart 840ms
 × test/waitlist-crash.test.ts > T3: a worker is killed after write 4 of an offer, then workers restart 2182ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected [ [ 'offered', 1, +0 ], …(4) ] to deeply equal [ [ 'offered', 1, 2 ], …(4) ]
AssertionError: expected [ [ 'offered', 1, 2 ], …(4) ] to deeply equal [ [ 'offered', 1, 2 ], …(4) ]
== nosectionlock
      Tests  13 passed (13)
== real
      Tests  29 passed (29)
exit 0
committed
```

</details>

### Claude

The crash tests catch a missing transaction at every crash point. Next, steps 6 and 7: the rate limit and safe retries. I'll run the new tests against the current services first, so I see them fail.

<details><summary>Tool: Bash: Write rate limit and idempotency tests, see them fail, implement, redeploy, rerun</summary>

```
S=<scratch>; R="$PWD"
cat > apps/api/test/rate-limit.test.ts <<'EOF'
import { expect, test } from 'vitest';
import { api, hold, newEvent, uniqueUser } from './helpers.js';

test('T4: 15 hold requests at once over both API instances, exactly 10 are accepted', async () => {
  const eventId = await newEvent();
  const user = uniqueUser();
  const responses = await Promise.all(
    Array.from({ length: 15 }, (_, i) => hold(user, eventId, [`A-${1 + Math.floor(i / 10)}-${1 + (i % 10)}`])),
  );
  const limited = responses.filter((r) => r.status === 429);
  expect(limited).toHaveLength(5);
  // "Accepted" means not limited. Only one of them can get a hold, because of R2.
  expect(responses.filter((r) => r.status === 201)).toHaveLength(1);
  expect(responses.filter((r) => r.status === 409)).toHaveLength(9);
  for (const response of limited) {
    expect(response.body.error.code).toBe('RATE_LIMITED');
    const seconds = Number(response.headers.get('Retry-After'));
    expect(Number.isInteger(seconds) && seconds >= 1 && seconds <= 60).toBe(true);
  }
  expect(new Set(responses.map((r) => r.instance))).toEqual(new Set(['api1', 'api2']));
});

test('T4: with a cancel after each hold, the first 10 succeed and the other 5 are limited', async () => {
  const eventId = await newEvent();
  const user = uniqueUser();
  const statuses: number[] = [];
  for (let i = 0; i < 15; i++) {
    const response = await hold(user, eventId, ['A-1-1']);
    statuses.push(response.status);
    if (response.status === 201) await api(user, 'DELETE', `/holds/${response.body.holdId}`);
  }
  expect(statuses).toEqual([...Array(10).fill(201), ...Array(5).fill(429)]);
  expect((await hold(uniqueUser(), eventId, ['A-1-1'])).status).toBe(201); // other users are not affected
});
EOF
cat > apps/api/test/idempotency.test.ts <<'EOF'
import { randomUUID } from 'node:crypto';
import { expect, test } from 'vitest';
import { api, db, hold, newEvent, uniqueUser } from './helpers.js';

const newKey = () => ({ 'Idempotency-Key': randomUUID() });
const holdsIn = async (eventId: string) =>
  (await db.query('SELECT count(*)::int AS n FROM holds WHERE event_id = $1', [eventId])).rows[0].n;

test('T5: the same hold request twice gives one hold and identical responses', async () => {
  const eventId = await newEvent();
  const user = uniqueUser();
  const key = newKey();
  const first = await hold(user, eventId, ['A-1-1', 'A-1-2'], key);
  const second = await hold(user, eventId, ['A-1-1', 'A-1-2'], key);
  expect(first.status).toBe(201);
  expect(second.status).toBe(201);
  expect(JSON.stringify(second.body)).toBe(JSON.stringify(first.body));
  expect(await holdsIn(eventId)).toBe(1);
});

test('T5: the same request 5 times at the same moment also gives one hold', async () => {
  const eventId = await newEvent();
  const user = uniqueUser();
  const key = newKey();
  const responses = await Promise.all(Array.from({ length: 5 }, () => hold(user, eventId, ['A-1-1'], key)));
  expect(responses.map((r) => r.status)).toEqual([201, 201, 201, 201, 201]);
  expect(new Set(responses.map((r) => JSON.stringify(r.body))).size).toBe(1);
  expect(await holdsIn(eventId)).toBe(1);
});

test('the same key with a different body answers 422', async () => {
  const eventId = await newEvent();
  const user = uniqueUser();
  const key = newKey();
  await hold(user, eventId, ['A-1-1'], key);
  const reused = await hold(user, eventId, ['A-1-2'], key);
  expect([reused.status, reused.body.error.code]).toEqual([422, 'IDEMPOTENCY_KEY_REUSED']);
  expect((await hold(uniqueUser(), eventId, ['A-1-2'], key)).status).toBe(201); // keys belong to a user
});

test('a 409 is replayed too, even after the seat became free', async () => {
  const eventId = await newEvent();
  const [ali, sara] = [uniqueUser('ali'), uniqueUser('sara')];
  const { body } = await hold(ali, eventId, ['A-1-1']);
  const key = newKey();
  const first = await hold(sara, eventId, ['A-1-1'], key);
  expect(first.status).toBe(409);
  await api(ali, 'DELETE', `/holds/${body.holdId}`);
  const second = await hold(sara, eventId, ['A-1-1'], key);
  expect([second.status, second.body]).toEqual([409, first.body]);
  expect((await hold(sara, eventId, ['A-1-1'], newKey())).status).toBe(201);
});

test('a confirm can be repeated safely', async () => {
  const eventId = await newEvent();
  const user = uniqueUser();
  const { body } = await hold(user, eventId, ['A-1-1']);
  const key = newKey();
  const confirm = () => api(user, 'POST', `/holds/${body.holdId}/confirm`, undefined, key);
  const [first, second] = await Promise.all([confirm(), confirm()]);
  expect([first.status, second.status]).toEqual([200, 200]);
  expect(second.body).toEqual(first.body);
  const without = await api(user, 'POST', `/holds/${body.holdId}/confirm`);
  expect(without.body.error.code).toBe('HOLD_NOT_ACTIVE');
});

test('repeats do not use up the rate limit, and a 429 is not stored', async () => {
  const eventId = await newEvent();
  const user = uniqueUser();
  const key = newKey();
  const first = await hold(user, eventId, ['A-1-1'], key);
  for (let i = 0; i < 12; i++) expect((await hold(user, eventId, ['A-1-1'], key)).body).toEqual(first.body);
  const limitedKey = newKey();
  const others = [];
  for (let i = 0; i < 10; i++) others.push((await hold(user, eventId, ['A-1-2'], i === 9 ? limitedKey : {})).status);
  expect(others).toEqual([...Array(9).fill(409), 429]);
  const { rows } = await db.query('SELECT 1 FROM idempotency_keys WHERE key = $1', [limitedKey['Idempotency-Key']]);
  expect(rows).toHaveLength(0);
});

test('a key can be used again after 24 hours', async () => {
  const eventId = await newEvent();
  const user = uniqueUser();
  const key = newKey();
  const { body } = await hold(user, eventId, ['A-1-1'], key);
  await api(user, 'DELETE', `/holds/${body.holdId}`);
  await db.query(`UPDATE idempotency_keys SET created_at = now() - interval '25 hours' WHERE user_id = $1`, [user]);
  const later = await hold(user, eventId, ['A-1-2'], key);
  expect(later.status).toBe(201);
});
EOF
echo "== before implementing"; (cd apps/api && node "$R/node_modules/vitest/vitest.mjs" run --reporter=verbose test/rate-limit.test.ts test/idempotency.test.ts 2>&1 | grep -E '✓|×|Tests ')

cat > apps/api/migrations/002_idempotency_body_as_text.sql <<'EOF'
-- jsonb reorders object keys, so a repeated response would not be identical to the first.
ALTER TABLE idempotency_keys ALTER COLUMN body TYPE text;
EOF
cat > apps/api/src/holds/rate-limiter.ts <<'EOF'
import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ApiError } from '../common/errors.js';
import { RedisClient } from '../common/redis.js';

const LIMIT = 10;
const WINDOW_MS = 60_000;

/**
 * Remembers when each request of the last minute was made. Redis runs a script
 * as one step, so two API instances can never both take the last place.
 * Returns 0 if the request is allowed, otherwise the wait in milliseconds.
 */
const SCRIPT = `
local time = redis.call('TIME')
local now = time[1] * 1000 + math.floor(time[2] / 1000)
local window = tonumber(ARGV[2])
redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', now - window)
if redis.call('ZCARD', KEYS[1]) < tonumber(ARGV[1]) then
  redis.call('ZADD', KEYS[1], now, ARGV[3])
  redis.call('PEXPIRE', KEYS[1], window)
  return 0
end
local oldest = redis.call('ZRANGE', KEYS[1], 0, 0, 'WITHSCORES')
return math.max(1, oldest[2] + window - now)
`;

@Injectable()
export class RateLimiter {
  constructor(private readonly redis: RedisClient) {}

  /** R8: at most 10 hold requests per user in any 60 seconds, over all API instances. */
  async check(userId: string): Promise<void> {
    let waitMs: number;
    try {
      waitMs = Number(
        await this.redis.client.eval(SCRIPT, 1, `hold-requests:${userId}`, LIMIT, WINDOW_MS, randomUUID()),
      );
    } catch (error) {
      // Without Redis we cannot enforce the limit, so we refuse new holds.
      console.error('Rate limiter is unavailable:', (error as Error).message);
      throw new ApiError('SERVICE_UNAVAILABLE', 'Holding seats is not possible right now, try again soon');
    }
    if (waitMs > 0) {
      const seconds = Math.ceil(waitMs / 1000);
      throw new ApiError('RATE_LIMITED', `Too many requests, try again in ${seconds} seconds`, {}, {
        'Retry-After': String(seconds),
      });
    }
  }
}
EOF
cat > apps/api/src/common/idempotency.ts <<'EOF'
import { createHash } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { Db, type Tx } from './db.js';
import { ApiError } from './errors.js';

const MAX_KEY_LENGTH = 255;

export interface Reply {
  status: number;
  body: unknown;
}

interface StoredReply {
  requestHash: string;
  status: number;
  body: string;
}

/**
 * R9: remembers the first response for each user and Idempotency-Key.
 * The key is saved in the same transaction as the work, so there is never
 * a hold without its saved response, or the other way round.
 */
@Injectable()
export class Idempotency {
  constructor(private readonly db: Db) {}

  /** The saved response for this request, if there is one. */
  async findReply(request: Request, userId: string): Promise<Reply | undefined> {
    const key = keyOf(request);
    if (!key) return undefined;
    const { rows } = await this.db.pool.query<StoredReply>(
      `SELECT request_hash AS "requestHash", status_code AS status, body FROM idempotency_keys
       WHERE user_id = $1 AND key = $2 AND created_at > now() - interval '24 hours'`,
      [userId, key],
    );
    return rows[0] && replay(rows[0], hashOf(request));
  }

  /** Runs `work` in a transaction and saves its response under the key, if one was sent. */
  async run(request: Request, userId: string, status: number, work: (tx: Tx) => Promise<unknown>): Promise<Reply> {
    const key = keyOf(request);
    if (!key) return { status, body: await this.db.transaction(work) };
    const hash = hashOf(request);

    return this.db.transaction(async (tx) => {
      // If the same key is being used right now, this waits until that request is
      // finished. A key older than 24 hours is taken over as if it were new.
      const { rowCount: isFirst } = await tx.query(
        `INSERT INTO idempotency_keys AS k (user_id, key, request_hash, created_at) VALUES ($1, $2, $3, now())
         ON CONFLICT (user_id, key) DO UPDATE SET request_hash = excluded.request_hash, created_at = excluded.created_at
         WHERE k.created_at <= now() - interval '24 hours'`,
        [userId, key, hash],
      );
      if (!isFirst) {
        const { rows } = await tx.query<StoredReply>(
          `SELECT request_hash AS "requestHash", status_code AS status, body FROM idempotency_keys
           WHERE user_id = $1 AND key = $2`,
          [userId, key],
        );
        return replay(rows[0]!, hash);
      }

      const reply = await runAndCatchRefusal(tx, status, work);
      await tx.query('UPDATE idempotency_keys SET status_code = $3, body = $4 WHERE user_id = $1 AND key = $2', [
        userId,
        key,
        reply.status,
        JSON.stringify(reply.body),
      ]);
      return reply;
    });
  }

  async deleteOldKeys(): Promise<void> {
    await this.db.pool.query(`DELETE FROM idempotency_keys WHERE created_at <= now() - interval '24 hours'`);
  }
}

/**
 * A refusal such as "seat taken" is a real answer, so it is saved and repeated.
 * Invalid requests and crashes are not saved: the client may fix them and retry.
 */
async function runAndCatchRefusal(tx: Tx, status: number, work: (tx: Tx) => Promise<unknown>): Promise<Reply> {
  await tx.query('SAVEPOINT before_work');
  try {
    return { status, body: await work(tx) };
  } catch (error) {
    if (!(error instanceof ApiError) || ![404, 409].includes(error.status)) throw error;
    await tx.query('ROLLBACK TO SAVEPOINT before_work');
    return { status: error.status, body: error.body };
  }
}

function replay(stored: StoredReply, hash: string): Reply {
  if (stored.requestHash !== hash) {
    throw new ApiError('IDEMPOTENCY_KEY_REUSED', 'This Idempotency-Key was already used for a different request');
  }
  return { status: stored.status, body: JSON.parse(stored.body) };
}

function keyOf(request: Request): string | undefined {
  const key = request.header('Idempotency-Key');
  if (key && key.length > MAX_KEY_LENGTH) {
    throw new ApiError('INVALID_REQUEST', `Idempotency-Key can have at most ${MAX_KEY_LENGTH} characters`);
  }
  return key || undefined;
}

function hashOf(request: Request): string {
  const content = [request.method, request.path, JSON.stringify(request.body ?? null)].join('\n');
  return createHash('sha256').update(content).digest('hex');
}
EOF
node - <<'EOF'
const fs=require('fs');
const edit=(f,pairs)=>{let s=fs.readFileSync(f,'utf8');for(const [a,b] of pairs){if(!s.includes(a))throw new Error(f+': '+a);s=s.replace(a,b)}fs.writeFileSync(f,s)};
const c='apps/api/src/holds/holds.controller.ts';
let s=fs.readFileSync(c,'utf8');
s=`import { Controller, Delete, HttpCode, Param, Post, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { Db } from '../common/db.js';
import { ApiError } from '../common/errors.js';
import { Idempotency } from '../common/idempotency.js';
import { UserId } from '../common/user-id.js';
import { HoldsService } from './holds.service.js';
import { RateLimiter } from './rate-limiter.js';

const MAX_SEATS = 6;

@Controller()
export class HoldsController {
  constructor(
    private readonly db: Db,
    private readonly holds: HoldsService,
    private readonly idempotency: Idempotency,
    private readonly rateLimiter: RateLimiter,
  ) {}

  @Post('events/:eventId/holds')
  async create(
    @UserId() userId: string,
    @Param('eventId') eventId: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    // Repeats are answered first, so they do not count towards the rate limit.
    let reply = await this.idempotency.findReply(request, userId);
    if (!reply) {
      await this.rateLimiter.check(userId);
      const seatIds = parseSeatIds(request.body);
      reply = await this.idempotency.run(request, userId, 201, (tx) =>
        this.holds.create(tx, eventId, userId, seatIds),
      );
    }
    response.status(reply.status).json(reply.body);
  }

  @Post('holds/:holdId/confirm')
  async confirm(
    @UserId() userId: string,
    @Param('holdId') holdId: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const reply = await this.idempotency.run(request, userId, 200, (tx) => this.holds.confirm(tx, holdId, userId));
    response.status(reply.status).json(reply.body);
  }

`+s.slice(s.indexOf("  @Delete('holds/:holdId')"));
fs.writeFileSync(c,s);
edit('apps/api/src/app.module.ts',[['HoldsService, WaitlistService]','HoldsService, WaitlistService, Idempotency, RateLimiter]'],["import { RedisClient }","import { Idempotency } from './common/idempotency.js';\nimport { RedisClient }"],["import { MeController }","import { RateLimiter } from './holds/rate-limiter.js';\nimport { MeController }"]]);
edit('apps/api/src/worker.module.ts',[['WaitlistWorker, WorkerLoop]','WaitlistWorker, Idempotency, WorkerLoop]'],["import { ExpiryWorker }","import { Idempotency } from './common/idempotency.js';\nimport { ExpiryWorker }"]]);
edit('apps/api/src/worker-loop.ts',[["import { ExpiryWorker }","import { Idempotency } from './common/idempotency.js';\nimport { ExpiryWorker }"],
["const POLL_INTERVAL_MS = 500;","const POLL_INTERVAL_MS = 500;\nconst CLEANUP_INTERVAL_MS = 60_000;"],
["  private finished?","  private nextCleanup = 0;\n  private finished?"],
["waitlist: WaitlistWorker,\n","waitlist: WaitlistWorker,\n    private readonly idempotency: Idempotency,\n"],
["      await this.drain(() => this.waitlist.runOnce());\n","      await this.drain(() => this.waitlist.runOnce());\n      await this.drain(() => this.cleanUp());\n"],
["  private async drain(",`  private async cleanUp(): Promise<boolean> {
    if (Date.now() < this.nextCleanup) return false;
    this.nextCleanup = Date.now() + CLEANUP_INTERVAL_MS;
    await this.idempotency.deleteOldKeys();
    return false;
  }

  private async drain(`]]);
edit('apps/api/test/worker-process.ts',[['new WaitlistWorker(db))','new WaitlistWorker(db), new Idempotency(db))'],["import { ExpiryWorker }","import { Idempotency } from '../src/common/idempotency.js';\nimport { ExpiryWorker }"]]);
EOF
npm run typecheck -w apps/api 2>&1 | grep error
docker compose up -d --build --wait api1 api2 worker1 worker2 2>&1 | grep -iE 'error|unhealthy'
(cd apps/api && node "$R/node_modules/vitest/vitest.mjs" run --reporter=verbose > "$S/real.log" 2>&1; echo "exit $?" >> "$S/real.log")
echo "== after"; grep -E '×|rate-limit|idempotency|Tests |Error|^exit' "$S/real.log"
```

</details>

<details><summary>Result</summary>

```
== before implementing
 × test/idempotency.test.ts > T5: the same hold request twice gives one hold and identical responses 120ms
 × test/idempotency.test.ts > T5: the same request 5 times at the same moment also gives one hold 46ms
 × test/idempotency.test.ts > the same key with a different body answers 422 31ms
 × test/rate-limit.test.ts > T4: 15 hold requests at once over both API instances, exactly 10 are accepted 131ms
 × test/idempotency.test.ts > a 409 is replayed too, even after the seat became free 43ms
 × test/idempotency.test.ts > a confirm can be repeated safely 30ms
 × test/idempotency.test.ts > repeats do not use up the rate limit, and a 429 is not stored 28ms
 ✓ test/idempotency.test.ts > a key can be used again after 24 hours 40ms
 × test/rate-limit.test.ts > T4: with a cancel after each hold, the first 10 succeed and the other 5 are limited 213ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 8 ⎯⎯⎯⎯⎯⎯⎯
      Tests  8 failed | 1 passed (9)
== after
 ✓ test/idempotency.test.ts > T5: the same hold request twice gives one hold and identical responses 221ms
Applied 002_idempotency_body_as_text.sql
 × test/rate-limit.test.ts > T4: 15 hold requests at once over both API instances, exactly 10 are accepted 231ms
 × test/idempotency.test.ts > T5: the same request 5 times at the same moment also gives one hold 182ms
 × test/rate-limit.test.ts > T4: with a cancel after each hold, the first 10 succeed and the other 5 are limited 216ms
 × test/holds.test.ts > T1: 200 users want the same seat at the same moment, exactly one gets it 357ms
 × test/holds.test.ts > users asking for overlapping seats in different orders never deadlock or share a seat 95ms
 × test/idempotency.test.ts > the same key with a different body answers 422 31ms
 × test/idempotency.test.ts > a 409 is replayed too, even after the seat became free 37ms
 × test/idempotency.test.ts > a confirm can be repeated safely 30ms
 × test/idempotency.test.ts > repeats do not use up the rate limit, and a 429 is not stored 30ms
 × test/idempotency.test.ts > a key can be used again after 24 hours 27ms
 × test/holds.test.ts > a hold is all or nothing and lasts 10 minutes 42ms
 × test/holds.test.ts > a user has at most one active hold, even with simultaneous requests 33ms
 × test/holds.test.ts > rejects invalid seats: no seats 27ms
 × test/holds.test.ts > rejects invalid seats: more than 6 28ms
Applied 002_idempotency_body_as_text.sql
Applied 002_idempotency_body_as_text.sql
 × test/holds.test.ts > rejects invalid seats: unknown seat 27ms
 × test/holds.test.ts > rejects invalid seats: duplicates 27ms
 × test/holds.test.ts > rejects invalid seats: not a list 28ms
 × test/holds.test.ts > rejects invalid seats: not strings 21ms
 × test/holds.test.ts > needs a valid user id and an existing event 30ms
 × test/waitlist.test.ts > through the API: join, get an offer from a running worker, confirm it 52ms
 × test/waitlist.test.ts > leaving the waitlist moves the others up 29ms
⎯⎯⎯⎯⎯⎯ Failed Tests 21 ⎯⎯⎯⎯⎯⎯⎯
SyntaxError: Unexpected token '<', "<html>
SyntaxError: Unexpected token '<', "<html>
SyntaxError: Unexpected token '<', "<html>
SyntaxError: Unexpected token '<', "<html>
SyntaxError: Unexpected token '<', "<html>
SyntaxError: Unexpected token '<', "<html>
 FAIL  test/idempotency.test.ts > T5: the same request 5 times at the same moment also gives one hold
SyntaxError: Unexpected token '<', "<html>
 ❯ test/idempotency.test.ts:25:21
 FAIL  test/idempotency.test.ts > the same key with a different body answers 422
SyntaxError: Unexpected token '<', "<html>
 ❯ test/idempotency.test.ts:35:3
 FAIL  test/idempotency.test.ts > a 409 is replayed too, even after the seat became free
SyntaxError: Unexpected token '<', "<html>
 ❯ test/idempotency.test.ts:44:20
 FAIL  test/idempotency.test.ts > a confirm can be repeated safely
SyntaxError: Unexpected token '<', "<html>
 ❯ test/idempotency.test.ts:57:20
 FAIL  test/idempotency.test.ts > repeats do not use up the rate limit, and a 429 is not stored
SyntaxError: Unexpect
[... 752 more characters left out]
```

</details>

### Claude

HTML from nginx again, right after a rebuild. The logs will show whether it's stale addresses or something new.

<details><summary>Tool: Bash: Summarise proxy errors and container addresses</summary>

```
docker compose logs --since 3m nginx | grep -oE '\[error\].*' | sed -E 's/client:.*upstream: /up: /; s/\*[0-9]+//' | cut -c1-150 | sort | uniq -c | sort -rn | head; docker compose logs --since 3m api1 api2 | tail -5; docker compose ps --format '{{.Name}} {{.Status}}' | grep api; docker inspect -f '{{.Name}} {{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' $(docker compose ps -q)
```

</details>

<details><summary>Result</summary>

```
72 [error] 22#22:  no live upstreams while connecting to upstream, up: "http://api/events/test-d2f8943d-8dff-42fc-84df-3e85b9bfe2be/holds", host: "localh
     63 [error] 22#22:  connect() failed (111: Connection refused) while connecting to upstream, up: "http://172.19.0.8:3001/events/test-d2f8943d-8dff-42fc-84
     60 [error] 22#22:  no live upstreams while connecting to upstream, up: "http://api/events/test-68684a30-a3dd-4dfc-9d6a-f749d266c058/holds", host: "localh
     60 [error] 22#22:  no live upstreams while connecting to upstream, up: "http://api/events/test-48f4aa10-92f7-4243-916c-fec60f4707d7/holds", host: "localh
     13 [error] 22#22:  connect() failed (111: Connection refused) while connecting to upstream, up: "http://172.19.0.7:3001/events/test-ca38a2b1-7f09-412d-8a
     12 [error] 22#22:  no live upstreams while connecting to upstream, up: "http://api/events/test-ca38a2b1-7f09-412d-8a2d-53e7bd25a564/holds", host: "localh
      8 [error] 22#22:  no live upstreams while connecting to upstream, up: "http://api/events/test-6749fab9-ad57-43fe-a6ad-583ce3b7e423/holds", host: "localh
      8 [error] 22#22:  no live upstreams while connecting to upstream, up: "http://api/events/test-4e5a953b-15f0-485c-bd6f-1c1f6c0992c3/holds", host: "localh
      7 [error] 22#22:  connect() failed (111: Connection refused) while connecting to upstream, up: "http://172.19.0.8:3001/events/test-880bdf53-f4a7-455f-a0
      3 [error] 22#22:  no live upstreams while connecting to upstream, up: "http://api/events/test-98252b24-f4e4-4ac1-9012-76a4075e624b/holds", host: "localh
api1-1  | API api1 is listening on port 3001
api2-1  | API api2 is listening on port 3001
seat-booking-api1-1 Up 16 seconds (healthy)
seat-booking-api2-1 Up 16 seconds (healthy)
/seat-booking-api1-1 172.19.0.7
/seat-booking-api2-1 172.19.0.6
/seat-booking-nginx-1 172.19.0.9
/seat-booking-postgres-1 172.19.0.4
/seat-booking-redis-1 172.19.0.2
/seat-booking-web-1 172.19.0.3
/seat-booking-worker1-1 172.19.0.8
/seat-booking-worker2-1 172.19.0.5
```

</details>

<details><summary>Tool: Bash: Restart the proxy with the APIs, repeat rebuilds three times, rerun all tests</summary>

```
S=<scratch>; R="$PWD"
node - <<'EOF'
const fs=require('fs');
const edit=(f,pairs)=>{let s=fs.readFileSync(f,'utf8');for(const [a,b] of pairs){if(!s.includes(a))throw new Error(f+': '+a);s=s.replace(a,b)}fs.writeFileSync(f,s)};
edit('nginx/nginx.conf',[[`  # Look the APIs up again when they are rebuilt and get a new address.
  # max_fails=0: keep trying an instance after a failure, instead of a 10 second ban.
  resolver 127.0.0.11 valid=2s;

  # Round robin: requests alternate between the two API instances.
`,`  # Round robin: requests alternate between the two API instances.
  # max_fails=0: keep trying an instance after a failure, instead of a 10 second ban.
`],['    zone api 64k;\n',''],['api1:3001 resolve max','api1:3001 max'],['api2:3001 resolve max','api2:3001 max']]);
edit('docker-compose.yml',[[`    depends_on:
      api1: { condition: service_healthy }
      api2: { condition: service_healthy }
`,`    depends_on:
      # restart: rebuilt APIs get new addresses, which nginx reads only at startup.
      api1: { condition: service_healthy, restart: true }
      api2: { condition: service_healthy, restart: true }
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1/health"]
      interval: 1s
      retries: 30
`]]);
EOF
docker compose up -d --wait 2>&1 | grep -iE 'error|unhealthy'
for round in 1 2 3; do docker compose up -d --force-recreate --wait api1 api2 worker1 worker2 nginx >/dev/null 2>&1; for i in 1 2 3 4 5 6; do curl -s -m 5 -o /dev/null -w '%{http_code} ' localhost:8080/health; done; done; echo
docker compose up -d --wait 2>&1 | grep -iE 'error|unhealthy'
(cd apps/api && node "$R/node_modules/vitest/vitest.mjs" run --reporter=verbose > "$S/real.log" 2>&1; echo "exit $?" >> "$S/real.log")
grep -E '×|rate-limit|idempotency|Tests |Error|^exit|Duration' "$S/real.log"
```

</details>

<details><summary>Result</summary>

```
200 200 200 200 200 200 200 200 200 200 200 200 200 200 200 200 200 200
 ✓ test/idempotency.test.ts > T5: the same hold request twice gives one hold and identical responses 200ms
 ✓ test/rate-limit.test.ts > T4: 15 hold requests at once over both API instances, exactly 10 are accepted 204ms
Applied 002_idempotency_body_as_text.sql
Applied 002_idempotency_body_as_text.sql
 ✓ test/idempotency.test.ts > T5: the same request 5 times at the same moment also gives one hold 562ms
Applied 002_idempotency_body_as_text.sql
 ✓ test/idempotency.test.ts > the same key with a different body answers 422 109ms
 ✓ test/idempotency.test.ts > a 409 is replayed too, even after the seat became free 158ms
 ✓ test/idempotency.test.ts > a confirm can be repeated safely 62ms
 ✓ test/rate-limit.test.ts > T4: with a cancel after each hold, the first 10 succeed and the other 5 are limited 899ms
 ✓ test/idempotency.test.ts > repeats do not use up the rate limit, and a 429 is not stored 166ms
 ✓ test/idempotency.test.ts > a key can be used again after 24 hours 60ms
      Tests  38 passed (38)
   Duration  9.09s (tests 93%, import 6%)
exit 0
```

</details>

### Claude

All 38 tests pass, and rebuilds no longer cause proxy errors. I'll check what happens when Redis is down, commit, and write the web page.

<details><summary>Tool: Bash: Check behaviour without Redis, commit, then write and deploy the web page</summary>

```
docker compose stop redis 2>&1 | tail -1
curl -s -m 8 -w ' %{http_code} %{time_total}s\n' localhost:8080/health
curl -s -m 8 -w ' %{http_code} %{time_total}s\n' -XPOST -H 'X-User-Id: r' -H 'content-type: application/json' -d '{"seatIds":["A-1-1"]}' localhost:8080/events/summer-concert/holds
docker compose start redis 2>&1 | tail -1; sleep 3; curl -s -w ' %{http_code}\n' localhost:8080/health
git add -A . ':!Shlenpower_Group_Seat_Booking_Task.md.html' && git commit -qm "Add shared rate limit and idempotent retries, with T4 and T5

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
cat > apps/web/lib/api.ts <<'EOF'
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';
export const EVENT_ID = 'summer-concert';

export interface EventInfo {
  id: string;
  name: string;
  startsAt: string;
  timezone: string;
  sections: string[];
}

export interface Seat {
  seatId: string;
  section: string;
  row: number;
  number: number;
  status: 'free' | 'held' | 'booked' | 'mine';
}

export interface Me {
  activeHold: { holdId: string; seatIds: string[]; expiresAt: string; fromWaitlist: boolean } | null;
  bookings: { bookingId: string; seatIds: string[] }[];
  waitlist: {
    entryId: string;
    section: string;
    count: number;
    status: 'waiting' | 'offered';
    position: number | null;
  }[];
  serverTime: string;
}

export class ApiError extends Error {
  constructor(
    readonly code: string,
    readonly unavailable: string[] = [],
    readonly retryAfterSeconds = 0,
  ) {
    super(code);
  }
}

async function request<T>(user: string, method: string, path: string, body?: unknown, key?: string): Promise<T> {
  const response = await fetch(API_URL + path, {
    method,
    cache: 'no-store',
    headers: {
      // Headers cannot carry Arabic letters, so the API expects the name percent-encoded.
      'X-User-Id': encodeURIComponent(user),
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(key ? { 'Idempotency-Key': key } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new ApiError('NETWORK');
  });
  if (response.ok) return (response.status === 204 ? undefined : await response.json()) as T;

  const error = await response.json().then((json) => json.error, () => undefined);
  throw new ApiError(
    error?.code ?? 'INTERNAL_ERROR',
    error?.unavailable,
    Number(response.headers.get('Retry-After') ?? 0),
  );
}

/** If the connection drops, we cannot know whether the request worked. The same key makes one retry safe. */
async function safePost<T>(user: string, path: string, body?: unknown): Promise<T> {
  const key = crypto.randomUUID();
  try {
    return await request<T>(user, 'POST', path, body, key);
  } catch (error) {
    if (error instanceof ApiError && error.code === 'NETWORK') return request<T>(user, 'POST', path, body, key);
    throw error;
  }
}

export const getEvent = (user: string) => request<EventInfo>(user, 'GET', `/events/${EVENT_ID}`);
export const getSeats = (user: string) => request<Seat[]>(user, 'GET', `/events/${EVENT_ID}/seats`);
export const getMe = (user: string) => request<Me>(user, 'GET', '/me');
export const holdSeats = (user: string, seatIds: string[]) =>
  safePost<{ holdId: string }>(user, `/events/${EVENT_ID}/holds`, { seatIds });
export const confirmHold = (user: string, holdId: string) => safePost<void>(user, `/holds/${holdId}/confirm`);
export const cancelHold = (user: string, holdId: string) => request<void>(user, 'DELETE', `/holds/${holdId}`);
export const joinWaitlist = (user: string, section: string, count: number) =>
  request<void>(user, 'POST', `/events/${EVENT_ID}/waitlist`, { section, count });
export const leaveWaitlist = (user: string, entryId: string) => request<void>(user, 'DELETE', `/waitlist/${entryId}`);
EOF
cat > apps/web/lib/i18n.ts <<'EOF'
export type Language = 'en' | 'ar';

const en = {
  title: 'Seat booking',
  yourName: 'Your name',
  useName: 'Save',
  enterName: 'Enter your name to see the seats.',
  loading: 'Loading…',
  offline: 'Connection lost. Trying again…',
  section: (s: string) => `Section ${s}`,
  row: (n: number) => `Row ${n}`,
  free: 'Free',
  held: 'Held',
  booked: 'Booked',
  mine: 'Mine',
  selected: 'Selected',
  chooseSeats: 'Choose up to 6 free seats, then press Hold.',
  selectedSeats: (ids: string) => `Selected: ${ids}`,
  hold: 'Hold',
  confirm: 'Confirm',
  cancel: 'Cancel',
  yourHold: 'Your hold',
  offerTitle: 'Seats are available for you!',
  offerText: 'Your turn on the waitlist has come. Confirm before the time runs out.',
  timeLeft: 'Time left',
  holdEnded: 'Your hold has expired and the seats were released.',
  bookedNow: (ids: string) => `Booked: ${ids}`,
  yourBookings: 'Your bookings',
  noBookings: 'No bookings yet.',
  seatsWanted: 'Seats',
  joinWaitlist: 'Join waitlist',
  leaveWaitlist: 'Leave waitlist',
  waiting: (position: number, count: number) => `Your position: ${position} (seats wanted: ${count})`,
  dismiss: 'Close',
  errors: {
    INVALID_REQUEST: 'The request is not valid. Check your name (up to 50 characters) and choose 1 to 6 seats.',
    SEAT_UNAVAILABLE: (ids: string) => `These seats were just taken: ${ids}. Nothing was held. Choose other seats.`,
    ACTIVE_HOLD_EXISTS: 'You already have an active hold. Confirm or cancel it first.',
    IDEMPOTENCY_KEY_REUSED: 'This request was already sent with different seats. Please try again.',
    RATE_LIMITED: (seconds: number) =>
      seconds > 0 ? `Too many attempts. You can try again in ${seconds} s.` : 'You can try again now.',
    HOLD_NOT_FOUND: 'This hold was not found.',
    HOLD_EXPIRED: 'This hold has expired, so it can no longer be confirmed.',
    HOLD_NOT_ACTIVE: 'This hold was already confirmed, cancelled or has expired.',
    ALREADY_ON_WAITLIST: 'You are already on the waitlist for this section.',
    ENTRY_NOT_FOUND: 'This waitlist entry was not found.',
    ENTRY_NOT_ACTIVE: 'You already have an offer for this waitlist entry.',
    EVENT_NOT_FOUND: 'This event was not found.',
    SERVICE_UNAVAILABLE: 'Seats cannot be held right now. Please try again soon.',
    NETWORK: 'The server cannot be reached. Check your connection and try again.',
    INTERNAL_ERROR: 'Something went wrong. Please try again.',
  },
};

export type Texts = typeof en;

const ar: Texts = {
  title: 'حجز المقاعد',
  yourName: 'اسمك',
  useName: 'حفظ',
  enterName: 'أدخل اسمك لعرض المقاعد.',
  loading: 'جارٍ التحميل…',
  offline: 'انقطع الاتصال. تجري إعادة المحاولة…',
  section: (s) => `القسم ${s}`,
  row: (n) => `الصف ${n}`,
  free: 'متاح',
  held: 'محجوز مؤقتًا',
  booked: 'محجوز',
  mine: 'لي',
  selected: 'محدد',
  chooseSeats: 'اختر حتى 6 مقاعد متاحة، ثم اضغط «حجز مؤقت».',
  selectedSeats: (ids) => `المقاعد المحددة: ${ids}`,
  hold: 'حجز مؤقت',
  confirm: 'تأكيد',
  cancel: 'إلغاء',
  yourHold: 'حجزك المؤقت',
  offerTitle: 'توفرت مقاعد لك!',
  offerText: 'حان دورك في قائمة الانتظار. أكّد الحجز قبل انتهاء الوقت.',
  timeLeft: 'الوقت المتبقي',
  holdEnded: 'انتهت مدة حجزك المؤقت وأصبحت المقاعد متاحة لغيرك.',
  bookedNow: (ids) => `تم الحجز: ${ids}`,
  yourBookings: 'حجوزاتك',
  noBookings: 'لا توجد حجوزات بعد.',
  seatsWanted: 'عدد المقاعد',
  joinWaitlist: 'انضم إلى قائمة الانتظار',
  leaveWaitlist: 'مغادرة قائمة الانتظار',
  waiting: (position, count) => `ترتيبك: ${position} (عدد المقاعد المطلوبة: ${count})`,
  dismiss: 'إغلاق',
  errors: {
    INVALID_REQUEST: 'الطلب غير صالح. تحقق من اسمك (50 حرفًا كحد أقصى) واختر من مقعد واحد إلى 6 مقاعد.',
    SEAT_UNAVAILABLE: (ids) => `حُجزت هذه المقاعد للتو: ${ids}. لم يُحجز أي مقعد. اختر مقاعد أخرى.`,
    ACTIVE_HOLD_EXISTS: 'لديك حجز مؤقت بالفعل. أكّده أو ألغه أولًا.',
    IDEMPOTENCY_KEY_REUSED: 'أُرسل هذا الطلب من قبل بمقاعد مختلفة. حاول مرة أخرى.',
    RATE_LIMITED: (seconds) =>
      seconds > 0 ? `محاولات كثيرة. يمكنك المحاولة بعد ${seconds} ثانية.` : 'يمكنك المحاولة الآن.',
    HOLD_NOT_FOUND: 'لم يُعثر على هذا الحجز المؤقت.',
    HOLD_EXPIRED: 'انتهت مدة هذا الحجز المؤقت، ولا يمكن تأكيده.',
    HOLD_NOT_ACTIVE: 'سبق تأكيد هذا الحجز المؤقت أو إلغاؤه أو انتهت مدته.',
    ALREADY_ON_WAITLIST: 'أنت بالفعل في قائمة الانتظار لهذا القسم.',
    ENTRY_NOT_FOUND: 'لم يُعثر على طلب الانتظار هذا.',
    ENTRY_NOT_ACTIVE: 'لديك عرض بالفعل لطلب الانتظار هذا.',
    EVENT_NOT_FOUND: 'لم يُعثر على هذه الفعالية.',
    SERVICE_UNAVAILABLE: 'لا يمكن حجز المقاعد الآن. حاول مرة أخرى بعد قليل.',
    NETWORK: 'تعذر الوصول إلى الخادم. تحقق من اتصالك وحاول مرة أخرى.',
    INTERNAL_ERROR: 'حدث خطأ ما. حاول مرة أخرى.',
  },
};

export const texts: Record<Language, Texts> = { en, ar };

/** For example "Sun 20 June, 21:00" and "Asia/Amman 20:00": the viewer's time, then the event's. */
export function formatStart(startsAt: string, eventTimezone: string, language: Language) {
  const locale = language === 'ar' ? 'ar-JO-u-nu-latn' : 'en-GB';
  const partsIn = (timeZone?: string) => {
    const parts = new Intl.DateTimeFormat(locale, {
      timeZone, weekday: 'short', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date(startsAt));
    const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
    return { date: `${get('weekday')} ${get('day')} ${get('month')}`, time: `${get('hour')}:${get('minute')}` };
  };
  const viewer = partsIn();
  const event = partsIn(eventTimezone);
  // Far away from the venue it can be another day there, so name the day too.
  const eventDate = event.date === viewer.date ? '' : `${event.date}, `;
  return { viewer: `${viewer.date}, ${viewer.time}`, event: `${eventDate}${event.time}` };
}

export function formatCountdown(ms: number): string {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
EOF
cat > apps/web/lib/use-live-data.ts <<'EOF'
import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, type EventInfo, getEvent, getMe, getSeats, type Me, type Seat } from './api';

const POLL_INTERVAL_MS = 1_000;

export interface LiveData {
  event: EventInfo;
  seats: Seat[];
  me: Me;
  /** Server clock minus this computer's clock, so countdowns do not depend on the local clock. */
  clockOffset: number;
}

/** Loads everything for this user every second. Stops while the tab is hidden. */
export function useLiveData(user: string) {
  const [data, setData] = useState<LiveData | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const latest = useRef(0);
  const event = useRef<EventInfo | null>(null);

  const refresh = useCallback(async () => {
    // Only the newest request may update the page. An older, slower answer is out of date.
    const id = ++latest.current;
    try {
      event.current ??= await getEvent(user);
      const [seats, me] = await Promise.all([getSeats(user), getMe(user)]);
      if (id !== latest.current) return;
      setData({ event: event.current, seats, me, clockOffset: Date.parse(me.serverTime) - Date.now() });
      setError(null);
    } catch (e) {
      if (id === latest.current) setError(e instanceof ApiError ? e : new ApiError('INTERNAL_ERROR'));
    }
  }, [user]);

  useEffect(() => {
    setData(null);
    setError(null);
    if (!user) return;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const loop = async () => {
      if (!document.hidden) await refresh();
      if (!stopped) timer = setTimeout(loop, POLL_INTERVAL_MS);
    };
    const onVisible = () => {
      if (!document.hidden) void refresh();
    };
    void loop();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      stopped = true;
      latest.current++; // ignore answers for the previous user
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [user, refresh]);

  return { data, error, refresh };
}
EOF
cat > apps/web/app/bidi-text.tsx <<'EOF'
const SEAT_ID = /([A-Z]-\d+-\d+)/;

/** Seat ids stay left to right, also inside an Arabic sentence. */
export function BidiText({ children }: { children: string }) {
  return children.split(SEAT_ID).map((part, i) => (SEAT_ID.test(part) ? <bdi key={i} dir="ltr">{part}</bdi> : part));
}
EOF
cat > apps/web/app/seat-map.tsx <<'EOF'
import type { Me, Seat } from '../lib/api';
import type { Texts } from '../lib/i18n';
import { WaitlistControls } from './waitlist-controls';

interface Props {
  sections: string[];
  seats: Seat[];
  selected: string[];
  canSelect: boolean;
  waitlist: Me['waitlist'];
  busy: boolean;
  t: Texts;
  onToggle: (seatId: string) => void;
  onJoin: (section: string, count: number) => void;
  onLeave: (entryId: string) => void;
}

export function SeatMap(props: Props) {
  const { sections, seats, selected, canSelect, waitlist, busy, t } = props;
  return (
    <div className="sections">
      {sections.map((section) => {
        const rows = Map.groupBy(seats.filter((seat) => seat.section === section), (seat) => seat.row);
        return (
          <section key={section} className="card">
            <h2>{t.section(section)}</h2>
            {[...rows].map(([row, rowSeats]) => (
              <div key={row} className="row">
                <span className="row-label">{t.row(row)}</span>
                {rowSeats.map((seat) => {
                  const isSelected = selected.includes(seat.seatId);
                  return (
                    <button
                      key={seat.seatId}
                      type="button"
                      className={`seat ${isSelected ? 'selected' : seat.status}`}
                      disabled={seat.status !== 'free' || !canSelect}
                      aria-pressed={isSelected}
                      aria-label={`${seat.seatId} ${isSelected ? t.selected : t[seat.status]}`}
                      title={`\u2066${seat.seatId}\u2069 ${t[seat.status]}`}
                      onClick={() => props.onToggle(seat.seatId)}
                    >
                      {seat.number}
                    </button>
                  );
                })}
              </div>
            ))}
            <WaitlistControls
              entry={waitlist.find((entry) => entry.section === section && entry.status === 'waiting')}
              busy={busy}
              t={t}
              onJoin={(count) => props.onJoin(section, count)}
              onLeave={props.onLeave}
            />
          </section>
        );
      })}
    </div>
  );
}
EOF
cat > apps/web/app/waitlist-controls.tsx <<'EOF'
import { useState } from 'react';
import type { Me } from '../lib/api';
import type { Texts } from '../lib/i18n';

interface Props {
  entry: Me['waitlist'][number] | undefined;
  busy: boolean;
  t: Texts;
  onJoin: (count: number) => void;
  onLeave: (entryId: string) => void;
}

export function WaitlistControls({ entry, busy, t, onJoin, onLeave }: Props) {
  const [count, setCount] = useState(1);
  if (entry) {
    return (
      <div className="waitlist">
        <strong>{t.waiting(entry.position ?? 1, entry.count)}</strong>
        <button type="button" disabled={busy} onClick={() => onLeave(entry.entryId)}>{t.leaveWaitlist}</button>
      </div>
    );
  }
  return (
    <div className="waitlist">
      <label>
        {t.seatsWanted}{' '}
        <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
          {[1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}
        </select>
      </label>
      <button type="button" disabled={busy} onClick={() => onJoin(count)}>{t.joinWaitlist}</button>
    </div>
  );
}
EOF
cat > apps/web/app/page.tsx <<'EOF'
'use client';

import { type FormEvent, useEffect, useRef, useState } from 'react';
import { ApiError, cancelHold, confirmHold, holdSeats, joinWaitlist, leaveWaitlist } from '../lib/api';
import { formatCountdown, formatStart, type Language, type Texts, texts } from '../lib/i18n';
import { useLiveData } from '../lib/use-live-data';
import { BidiText } from './bidi-text';
import { SeatMap } from './seat-map';

const MAX_SEATS = 6;

type Notice =
  | { kind: 'error'; error: ApiError; retryAt: number }
  | { kind: 'ended' }
  | { kind: 'booked'; seatIds: string[] };

export default function Page() {
  const [ready, setReady] = useState(false);
  const [language, setLanguage] = useState<Language>('en');
  const [user, setUser] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [selection, setSelection] = useState<string[]>([]);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const { data, error, refresh } = useLiveData(user);
  const t = texts[language];

  // Local storage exists only in the browser, so it is read after the first render.
  useEffect(() => {
    const name = localStorage.getItem('name') ?? '';
    setUser(name);
    setNameInput(name);
    setLanguage(localStorage.getItem('language') === 'ar' ? 'ar' : 'en');
    setReady(true);
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.title = t.title;
  }, [language, t]);

  const activeHold = data?.me.activeHold ?? null;
  const timeLeft = activeHold && data ? Date.parse(activeHold.expiresAt) - (now + data.clockOffset) : 0;

  // Tell the user when a hold disappears without them confirming or cancelling it.
  const watchedHold = useRef<string | null>(null);
  useEffect(() => {
    if (!data) return;
    if (watchedHold.current && !activeHold) setNotice({ kind: 'ended' });
    watchedHold.current = activeHold?.holdId ?? null;
  }, [data, activeHold]);

  // Seats that someone else took meanwhile drop out of the selection.
  const isFree = new Set(data?.seats.filter((seat) => seat.status === 'free').map((seat) => seat.seatId));
  const selected = activeHold ? [] : selection.filter((id) => isFree.has(id));

  function toggle(seatId: string) {
    if (selected.includes(seatId)) setSelection(selected.filter((id) => id !== seatId));
    else if (selected.length < MAX_SEATS) setSelection([...selected, seatId]);
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setNotice(null);
    try {
      await action();
    } catch (e) {
      const apiError = e instanceof ApiError ? e : new ApiError('INTERNAL_ERROR');
      setNotice({ kind: 'error', error: apiError, retryAt: Date.now() + apiError.retryAfterSeconds * 1000 });
    }
    await refresh();
    setBusy(false);
  }

  const hold = () => run(async () => {
    await holdSeats(user, selected);
    setSelection([]);
  });
  const confirm = () => run(async () => {
    if (!activeHold) return;
    await confirmHold(user, activeHold.holdId);
    watchedHold.current = null;
    setNotice({ kind: 'booked', seatIds: activeHold.seatIds });
  });
  const cancel = () => run(async () => {
    if (!activeHold) return;
    await cancelHold(user, activeHold.holdId);
    watchedHold.current = null;
  });

  function saveName(e: FormEvent) {
    e.preventDefault();
    const name = nameInput.trim();
    localStorage.setItem('name', name);
    watchedHold.current = null;
    setSelection([]);
    setNotice(null);
    setUser(name);
  }

  function switchLanguage() {
    const next = language === 'en' ? 'ar' : 'en';
    localStorage.setItem('language', next);
    setLanguage(next);
  }

  if (!ready) return null;
  const start = data && formatStart(data.event.startsAt, data.event.timezone, language);

  return (
    <main>
      <header>
        <form onSubmit={saveName}>
          <label>
            {t.yourName}{' '}
            <input value={nameInput} maxLength={50} dir="auto" onChange={(e) => setNameInput(e.target.value)} />
          </label>
          <button type="submit" disabled={nameInput.trim() === user}>{t.useName}</button>
        </form>
        <button type="button" lang={language === 'en' ? 'ar' : 'en'} onClick={switchLanguage}>
          {language === 'en' ? 'العربية' : 'English'}
        </button>
      </header>

      {!user && <p>{t.enterName}</p>}
      {user && !data && !error && <p>{t.loading}</p>}
      {error && <p className="notice error" role="alert">{error.code === 'NETWORK' ? t.offline : errorText(error, 0, t)}</p>}

      {data && start && (
        <>
          <h1><bdi>{data.event.name}</bdi></h1>
          <p>
            <bdi>{start.viewer}</bdi> (<bdi dir="ltr">{data.event.timezone}</bdi> <bdi>{start.event}</bdi>)
          </p>

          <div className="panel">
            {notice && (
              <p className={`notice ${notice.kind}`} role="alert">
                <span>
                  <BidiText>
                    {notice.kind === 'error' ? errorText(notice.error, Math.ceil((notice.retryAt - now) / 1000), t)
                      : notice.kind === 'ended' ? t.holdEnded
                      : t.bookedNow(notice.seatIds.join(', '))}
                  </BidiText>
                </span>
                <button type="button" onClick={() => setNotice(null)}>{t.dismiss}</button>
              </p>
            )}

            {activeHold ? (
              <div className={activeHold.fromWaitlist ? 'hold offer' : 'hold'} role={activeHold.fromWaitlist ? 'alert' : undefined}>
                <h2>{activeHold.fromWaitlist ? t.offerTitle : t.yourHold}</h2>
                {activeHold.fromWaitlist && <p>{t.offerText}</p>}
                <p><BidiText>{activeHold.seatIds.join(', ')}</BidiText></p>
                {/* aria-live off: a screen reader should not read out every second. */}
                <p aria-live="off">{t.timeLeft}: <strong className="countdown" dir="ltr">{formatCountdown(timeLeft)}</strong></p>
                <button type="button" className="primary" disabled={busy || timeLeft <= 0} onClick={confirm}>{t.confirm}</button>{' '}
                <button type="button" disabled={busy || timeLeft <= 0} onClick={cancel}>{t.cancel}</button>
              </div>
            ) : (
              <div className="hold">
                <p><BidiText>{selected.length ? t.selectedSeats(selected.join(', ')) : t.chooseSeats}</BidiText></p>
                <button type="button" className="primary" disabled={busy || !selected.length} onClick={hold}>{t.hold}</button>
              </div>
            )}
          </div>

          <ul className="legend">
            {(['free', 'selected', 'mine', 'held', 'booked'] as const).map((status) => (
              <li key={status}><span className={`seat ${status}`} /> {t[status]}</li>
            ))}
          </ul>

          <SeatMap
            sections={data.event.sections}
            seats={data.seats}
            selected={selected}
            canSelect={!activeHold && !busy}
            waitlist={data.me.waitlist}
            busy={busy}
            t={t}
            onToggle={toggle}
            onJoin={(section, count) => run(() => joinWaitlist(user, section, count))}
            onLeave={(entryId) => run(() => leaveWaitlist(user, entryId))}
          />

          <section className="card">
            <h2>{t.yourBookings}</h2>
            {data.me.bookings.length === 0 && <p>{t.noBookings}</p>}
            <ul>
              {data.me.bookings.map((booking) => (
                <li key={booking.bookingId}><BidiText>{booking.seatIds.join(', ')}</BidiText></li>
              ))}
            </ul>
          </section>
        </>
      )}
    </main>
  );
}

function errorText(error: ApiError, secondsLeft: number, t: Texts): string {
  if (error.code === 'SEAT_UNAVAILABLE') return t.errors.SEAT_UNAVAILABLE(error.unavailable.join(', '));
  if (error.code === 'RATE_LIMITED') return t.errors.RATE_LIMITED(secondsLeft);
  const text = t.errors[error.code as keyof Texts['errors']];
  return typeof text === 'string' ? text : t.errors.INTERNAL_ERROR;
}
EOF
cat > apps/web/app/globals.css <<'EOF'
:root { font-family: system-ui, sans-serif; color: #1c1c1c; background: #f6f6f4; }
body { margin: 0; }
main { max-width: 1100px; margin: 0 auto; padding: 16px; }
header, .waitlist, .notice, .legend { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; }
h1 { margin-bottom: 0; }
h2 { font-size: 1.1rem; margin: 0 0 8px; }
button, input, select { font: inherit; padding: 4px 10px; }
.primary { background: #1a56db; color: #fff; border: 1px solid #1a56db; border-radius: 4px; }
.primary:disabled { opacity: .45; }
.panel { position: sticky; top: 0; z-index: 1; background: #f6f6f4; padding: 8px 0; }
.card, .hold { background: #fff; border: 1px solid #ccc; border-radius: 6px; padding: 12px; }
.offer { border: 3px solid #b45309; background: #fffbeb; }
.countdown { font-size: 1.4rem; font-variant-numeric: tabular-nums; }
.notice { padding: 8px 12px; margin: 0 0 8px; border-radius: 6px; background: #fef3c7; }
.notice.error { background: #fee2e2; }
.notice.booked { background: #dcfce7; }
.legend { list-style: none; padding: 0; justify-content: flex-start; gap: 16px; }
.legend li { display: flex; align-items: center; gap: 6px; }
.sections { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); gap: 16px; margin-bottom: 16px; }
.row { display: flex; gap: 3px; margin-bottom: 3px; align-items: center; }
.row-label { width: 4.2em; flex: none; font-size: .8rem; }
.seat { flex: 1; min-width: 0; max-width: 32px; height: 28px; padding: 0; font-size: .75rem; border-radius: 4px; border: 1px solid #166534; background: #fff; color: #166534; cursor: pointer; }
.seat:disabled { cursor: default; }
.seat.selected { background: #1a56db; border-color: #1a56db; color: #fff; }
.seat.mine { background: #166534; color: #fff; outline: 2px solid #86efac; }
.seat.held { border-color: #92400e; color: #451a03; background: repeating-linear-gradient(45deg, #fde68a 0 4px, #fff 4px 8px); }
.seat.booked { background: #555; border-color: #555; color: #ddd; }
.legend .seat { display: inline-block; flex: none; width: 24px; height: 20px; cursor: default; }
EOF
sed -i "1i import './globals.css';" apps/web/app/layout.tsx
npm run typecheck -w apps/web 2>&1 | grep error
docker compose up -d --build --wait --no-deps web 2>&1 | grep -iE 'error|unhealthy'; curl -s -o /dev/null -w 'web %{http_code}\n' localhost:3000
```

</details>

<details><summary>Tool: ToolSearch</summary>

```
{
  "query": "select:mcp__plugin_playwright_playwright__browser_navigate,mcp__plugin_playwright_playwright__browser_run_code_unsafe,mcp__plugin_playwright_playwright__browser_take_screenshot"
}
```

</details>

<details><summary>Result</summary>

```
Container seat-booking-redis-1 Stopped
{"status":"degraded","database":"up","redis":"down"} 503 0.004526s
{"error":{"code":"SERVICE_UNAVAILABLE","message":"Holding seats is not possible right now, try again soon"}} 503 0.004243s
 Container seat-booking-redis-1 Started
{"status":"ok","database":"up","redis":"up"} 200
app/seat-map.tsx(23,26): error TS2550: Property 'groupBy' does not exist on type 'MapConstructor'. Do you need to change your target library? Try changing the 'lib' compiler option to 'es2024' or later.
app/seat-map.tsx(23,85): error TS7006: Parameter 'seat' implicitly has an 'any' type.
app/seat-map.tsx(30,32): error TS7006: Parameter 'seat' implicitly has an 'any' type.
app/seat-map.tsx(39,79): error TS7053: Element implicitly has an 'any' type because expression of type 'any' can't be used to index type '{ title: string; yourName: string; useName: string; enterName: string; loading: string; offline: string; section: (s: string) => string; row: (n: number) => string; free: string; held: string; booked: string; mine: string; ... 19 more ...; errors: { ...; }; }'.
app/seat-map.tsx(40,60): error TS7053: Element implicitly has an 'any' type because expression of type 'any' can't be used to index type '{ title: string; yourName: string; useName: string; enterName: string; loading: string; offline: string; section: (s: string) => string; row: (n: number) => string; free: string; held: string; booked: string; mine: string; ... 19 more ...; errors: { ...; }; }'.
npm error Lifecycle script `typecheck` failed with error:
npm error code 2
npm error path <project>\apps\web
npm error workspace @seat-booking/web
npm error location <project>\apps\web
npm error command failed
npm error command <path> /d /s /c tsc --noEmit
#14 4.877 app/seat-map.tsx(23,26): error TS2550: Property 'groupBy' does not exist on type 'MapConstructor'. Do you need to change your target library? Try changing the 'lib' compiler option to 'es2024' or later.
#14 4.877 app/seat-map.tsx(23,85): error TS7006: Parameter 'seat' implicitly has an 'any' type.
#14 4.877 app/seat-map.tsx(30,32): error TS7006: Parameter 'seat' implicitly has an 'any' type.
#14 4.877 app/seat-map.tsx(39,79): error TS7053: Element implicitly has an 'any' type because expression of type 'any' can't be used to index type '{ title: string; yourName: string; useName: string; enterName: string; loading: string; offline: string; section: (s: string) => string; row: (n: number) => string; free: string; held: string; booked: string; mine: string; ... 19 more ...; errors: { ...; }; }'.
#14 4.877 app/seat-map.tsx(40,60): error TS7053: Element implicitly has an 'any' type because expression of type 'any' can't be used to index type '{ title: string; yourName: string; useName: string; enterName: string; loading: string; offline: string; section: (s: string) => string; row: (n: number) => string; free: string; held: string; booked: string; mine: string; ... 19 more ...; errors: { ...; }; }'.
#14 4.953 npm error Lifecycle script `build` failed with error:
#14 4.953 npm error code 1
#14 4.953 npm error path /repo/apps/web
#14 4.953 npm error workspace @seat-booking/web
#14 4.953 npm error location /repo/apps/web
#14 4.953 npm error command failed
#14 4.953 npm error command sh -c next build
#14 ERROR: process "/bin/sh -c npm run build -w apps/web" did not complete successfully: exit code: 1
4.877 app/seat-map.tsx(40,60): error TS7053: Element implicitly has an 'any' type because expression of type 'any' can't be used to index type '{ title: string; yourName: string; useName: string; enterName: string; loading: string; offline: string; section: (s: string) => string; row: (n: number) => string; free: string; held: string; booked: string; mine: string; ... 19 more ...; errors: { ...; }; }'.
4.953 npm error Lifecycle script `build` failed with error:
4.953 npm error code 1
4.953 npm
[... 189 more characters left out]
```

</details>

<details><summary>Tool: Bash: Fix the library setting, typecheck and redeploy the page</summary>

```
sed -i 's/"ES2023"\]/"ES2024"]/' apps/web/tsconfig.json
npm run typecheck -w apps/web 2>&1 | grep error
docker compose up -d --build --wait --no-deps web 2>&1 | grep -iE 'error|unhealthy'; curl -s -o /dev/null -w 'web %{http_code}\n' localhost:3000
```

</details>

<details><summary>Tool: Write: <scratch>\flow.js</summary>

```
async (page) => {
  const browser = page.context().browser();
  const log = [];
  const shots = '<scratch>/';
  const problems = [];
  const open = async (name, tz) => {
    const ctx = await browser.newContext({ timezoneId: tz, viewport: { width: 1100, height: 900 } });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => problems.push(name + ': ' + e.message));
    await p.goto('http://localhost:3000');
    await p.locator('input').fill(name);
    await p.locator('header form button').click();
    await p.locator('.seat.free').nth(5).waitFor();
    return p;
  };
  const id = Math.random().toString(36).slice(2, 6);
  const seat = (p, s) => p.locator(`button[aria-label^="${s} "]`);
  const alertText = async (p) => (await p.locator('.notice').innerText()).replace(/\s+/g, ' ');
  try {
    const ali = await open('Ali ' + id, 'Europe/Istanbul');
    const layla = await open('ليلى ' + id, 'Europe/Paris');
    log.push('start (Paris): ' + (await layla.locator('h1 + p').innerText()));

    // Ali holds two seats; Layla sees them within 2 s
    await seat(ali, 'E-9-1').click(); await seat(ali, 'E-9-2').click();
    await ali.getByRole('button', { name: 'Hold', exact: true }).click();
    await ali.locator('.countdown').waitFor();
    const t0 = Date.now();
    await layla.locator('button.held[aria-label^="E-9-1 "]').waitFor({ timeout: 3000 });
    log.push('other user sees hold after ms: ' + (Date.now() - t0));
    log.push('countdown: ' + (await ali.locator('.countdown').innerText()) + ', mine: ' + (await ali.locator('button.mine').count()));

    // Layla: Arabic, waitlist, then an offer after Ali cancels
    await layla.getByRole('button', { name: 'العربية' }).click();
    log.push('dir: ' + (await layla.evaluate(() => document.documentElement.dir + ' ' + document.documentElement.lang)));
    log.push('start (ar): ' + (await layla.locator('h1 + p').innerText()));
    const sectionE = layla.locator('section.card').nth(4);
    await sectionE.locator('select').selectOption('2');
    await sectionE.getByRole('button').last().click();
    await sectionE.locator('strong').waitFor();
    log.push('waitlist: ' + (await sectionE.locator('strong').innerText()));
    await ali.getByRole('button', { name: 'Cancel', exact: true }).click();
    const t1 = Date.now();
    await layla.locator('.offer .countdown').waitFor({ timeout: 5000 });
    log.push('offer after ms: ' + (Date.now() - t1) + ' ' + (await layla.locator('.offer').innerText()).replace(/\s+/g, ' '));
    await layla.screenshot({ path: shots + 'ar-offer.png' });
    await layla.locator('.offer .primary').click();
    await layla.locator('.notice.booked').waitFor();
    log.push('booked: ' + (await alertText(layla)) + ' | list: ' + (await layla.locator('section.card').last().innerText()).replace(/\s+/g, ' '));
    log.push('seat id direction: ' + (await layla.locator('section.card').last().locator('bdi').first().getAttribute('dir')));

    // Conflict: Ali's page is stale (polling blocked) while Layla takes the seat
    await ali.locator('button.free[aria-label^="E-8-1 "]').waitFor();
    await ali.locator('.countdown').waitFor({ state: 'detached' });
    await seat(ali, 'E-8-1').click();
    await ali.route('**/seats', (r) => r.abort());
    await seat(layla, 'E-8-1').click();
    await layla.locator('.panel .primary').click();
    await layla.locator('.countdown').waitFor();
    await ali.getByRole('button', { name: 'Hold', exact: true }).click();
    await ali.locator('.notice.error').first().waitFor();
    log.push('conflict: ' + (await ali.locator('.notice.error').allInnerTexts()).join(' || ').replace(/\s+/g, ' '));
    await ali.unroute('**/seats');

    // Rate limit: hold and cancel until limited
    let i = 0;
    for (; i < 12; i++) {
      await ali.locator('.countdown').waitFor({ state: 'detached' });
      await ali.locator('button.free[aria-label^="E-7-1 "]').click();
      await ali.getByRole('button', { name: 'Hold', exact: true }).click();
      const got = await Promise.race([
        ali.locator('.countdown').waitFor().then(() => 'hold'),
        ali.locator('.notice.error').waitFor().then(() => 'error'),
      ]);
      if (got === 'error') break;
      await ali.getByRole('button', { name: 'Cancel', exact: true }).click();
    }
    log.push(`rate limit after ${i} more holds: ` + (await alertText(ali)));
    await ali.waitForTimeout(1500);
    log.push('counting down: ' + (await alertText(ali)));

    // Reload keeps name and language
    await layla.reload();
    await layla.locator('.countdown').waitFor();
    log.push('after reload: ' + (await layla.locator('input').inputValue()) + ' ' + (await layla.evaluate(() => document.documentElement.dir)));
    await ali.screenshot({ path: shots + 'en.png' });
    globalThis.__layla = layla;
    log.push('LAYLA_NAME=' + 'ليلى ' + id);
  } catch (e) { log.push('FAILED: ' + e.message.slice(0, 600)); }
  log.push('page errors: ' + JSON.stringify(problems));
  return log.join('\n');
}

```

</details>

<details><summary>Result</summary>

```
web 200
```

</details>

<details><summary>Result</summary>

```
File created successfully at: <scratch>\flow.js (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Tool: mcp__plugin_playwright_playwright__browser_run_code_unsafe</summary>

```
{
  "filename": "<scratch>\\flow.js"
}
```

</details>

<details><summary>Result</summary>

```
### Error
Error: async initializeServer: Chromium distribution 'chrome' is not found at <home>\AppData\Local\Google\Chrome\Application\chrome.exe
Run "npx playwright install chrome"
```

</details>

### Claude

The browser tool needs Chrome, which isn't installed. Windows includes Edge, so I'll drive that from a temporary script in my scratchpad and install nothing in your project.

<details><summary>Tool: Bash: Drive the page in Edge with two users through every flow</summary>

```
S=<scratch>; mkdir -p "$S/pw"; cd "$S/pw" && npm init -y >/dev/null && npm i playwright-core --no-audit --no-fund 2>&1 | tail -1
cat > run.cjs <<'EOF'
const { chromium } = require('playwright-core'); const fs = require('fs');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await (await browser.newContext()).newPage();
  page.setDefaultTimeout(8000);
  const fn = eval('(' + fs.readFileSync(process.argv[2], 'utf8') + ')');
  console.log(await fn(page)); await browser.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
EOF
timeout 100 node run.cjs ../flow.js
```

</details>

<details><summary>Result</summary>

```
added 1 package in 1s
start (Paris): Sun 20 June, 19:00 (Asia/Amman 20:00)
other user sees hold after ms: 1339
countdown: 9:59, mine: 2
dir: rtl ar
start (ar): الأحد 20 حزيران, 19:00 (Asia/Amman 20:00)
waitlist: ترتيبك: 1 (عدد المقاعد المطلوبة: 2)
offer after ms: 1837 توفرت مقاعد لك! حان دورك في قائمة الانتظار. أكّد الحجز قبل انتهاء الوقت. E-9-1, E-9-2 الوقت المتبقي: 9:59 تأكيد إلغاء
booked: تم الحجز: E-9-1, E-9-2 إغلاق | list: حجوزاتك E-9-1, E-9-2
seat id direction: ltr
conflict: Connection lost. Trying again… || These seats were just taken: E-8-1. Nothing was held. Choose other seats. Close
FAILED: locator.innerText: Error: strict mode violation: locator('.notice') resolved to 2 elements:
    1) <p role="alert" class="notice error">Connection lost. Trying again…</p> aka getByText('Connection lost. Trying again…')
    2) <p role="alert" class="notice error">…</p> aka getByText('These seats were just taken: E-8-1. Nothing was held. Choose other seats.Close')

Call log:
[2m  - waiting for locator('.notice')[22m

page errors: []
Shell cwd was reset to <project>
```

</details>

<details><summary>Tool: Bash: Fix the browser script and Arabic comma, redeploy the page and rerun all flows</summary>

```
S=<scratch>
node - "$S/flow.js" <<'EOF'
const fs=require('fs');
const edit=(f,pairs)=>{let s=fs.readFileSync(f,'utf8');for(const [a,b] of pairs){if(!s.includes(a))throw new Error(f+': '+a);s=s.replace(a,b)}fs.writeFileSync(f,s)};
edit(process.argv[2],[["await ali.unroute('**/seats');","await ali.unroute('**/seats');\n    await ali.locator('.notice button').click();\n    await ali.locator('.notice').first().waitFor({ state: 'detached' });"],
["    globalThis.__layla = layla;\n    log.push('LAYLA_NAME=' + 'ليلى ' + id);",`    require('child_process').execSync(\`docker compose exec -T postgres psql -U app seats -c "UPDATE holds SET expires_at = clock_timestamp() + interval '3 seconds' WHERE status = 'active' AND event_id = 'summer-concert'"\`, { cwd: '<project>' });
    await layla.waitForTimeout(1500);
    log.push('about to expire: ' + (await layla.locator('.countdown').innerText()));
    await layla.locator('.notice.ended').waitFor();
    log.push('expired: ' + (await alertText(layla)));
    await layla.locator('button.free[aria-label^="E-8-1 "]').waitFor();
    log.push('seat is free again');
    await layla.screenshot({ path: shots + 'ar.png', fullPage: true });`]]);
edit('apps/web/lib/i18n.ts',[["  const eventDate = event.date === viewer.date ? '' : `${event.date}, `;\n  return { viewer: `${viewer.date}, ${viewer.time}`","  const comma = language === 'ar' ? '، ' : ', ';\n  const eventDate = event.date === viewer.date ? '' : event.date + comma;\n  return { viewer: viewer.date + comma + viewer.time"]]);
EOF
npm run typecheck -w apps/web 2>&1 | grep error
docker compose up -d --build --wait --no-deps web 2>&1 | grep -iE 'error|unhealthy'
(cd "$S/pw" && timeout 100 node run.cjs ../flow.js)
```

</details>

<details><summary>Result</summary>

```
start (Paris): Sun 20 June, 19:00 (Asia/Amman 20:00)
FAILED: locator.click: Timeout 30000ms exceeded.
Call log:
[2m  - waiting for locator('button[aria-label^="E-9-1 "]')[22m
[2m    - locator resolved to <button disabled type="button" class="seat booked" aria-pressed="false" title="⁦E-9-1⁩ Booked" aria-label="E-9-1 Booked">1</button>[22m
[2m  - attempting click action[22m
[2m    2 × waiting for element to be visible, enabled and stable[22m
[2m      - element is not enabled[22m
[2m    - retrying click action[22m
[2m    - waiting 20ms[22m
[2m    2 × waiting for element to be visible, enabled and stable[22m
[2m      - element is not enable
page errors: []
```

</details>

### Claude

My first run booked those seats for good, as it should. I'll use another row. The script also gets a shorter timeout.

<details><summary>Tool: Bash: Rerun the browser flows on a different row</summary>

```
S=<scratch>
sed -i 's/E-9-/E-5-/g; s/const p = await ctx.newPage();/const p = await ctx.newPage(); p.setDefaultTimeout(6000);/' "$S/flow.js"
(cd "$S/pw" && timeout 80 node run.cjs ../flow.js)
```

</details>

<details><summary>Result</summary>

```
start (Paris): Sun 20 June, 19:00 (Asia/Amman 20:00)
other user sees hold after ms: 1332
countdown: 9:59, mine: 2
dir: rtl ar
start (ar): الأحد 20 حزيران، 19:00 (Asia/Amman 20:00)
waitlist: ترتيبك: 1 (عدد المقاعد المطلوبة: 2)
offer after ms: 811 توفرت مقاعد لك! حان دورك في قائمة الانتظار. أكّد الحجز قبل انتهاء الوقت. E-5-1, E-5-2 الوقت المتبقي: 10:00 تأكيد إلغاء
booked: تم الحجز: E-5-1, E-5-2 إغلاق | list: حجوزاتك E-5-1, E-5-2
seat id direction: ltr
FAILED: locator.waitFor: Timeout 6000ms exceeded.
Call log:
[2m  - waiting for locator('button.free[aria-label^="E-8-1 "]') to be visible[22m

page errors: []
[This command modified 1 file you've previously read: <scratch>\flow.js. Call Read before editing.]
```

</details>

### Claude

That seat is still held by the first run, for its 10 minutes. I'll expire my own leftover test holds first.

<details><summary>Tool: Bash: Expire leftover test holds and rerun the browser flows</summary>

```
S=<scratch>
docker compose exec -T postgres psql -U app seats -c "UPDATE holds SET expires_at = clock_timestamp() WHERE status='active' AND event_id='summer-concert' RETURNING user_id"
sed -i 's/E-5-/E-4-/g' "$S/flow.js"; sleep 1
(cd "$S/pw" && timeout 80 node run.cjs ../flow.js | tail -n +8)
```

</details>

<details><summary>Result</summary>

```
user_id
-----------
 ليلى vky8
(1 row)

UPDATE 1
booked: تم الحجز: E-4-1, E-4-2 إغلاق | list: حجوزاتك E-4-1, E-4-2
seat id direction: ltr
conflict: Connection lost. Trying again… || These seats were just taken: E-8-1. Nothing was held. Choose other seats. Close
rate limit after 8 more holds: Too many attempts. You can try again in 58 s. Close
counting down: Too many attempts. You can try again in 56 s. Close
after reload: ليلى o43o rtl
about to expire: 0:02
expired: انتهت مدة حجزك المؤقت وأصبحت المقاعد متاحة لغيرك. إغلاق
seat is free again
page errors: []
[This command modified 1 file you've previously read: <scratch>\flow.js. Call Read before editing.]
```

</details>

### Claude

Every flow works, and the page logged no errors. Now I'll look at the screens themselves.

<details><summary>Tool: Read: <scratch>\ar-offer.png</summary>

```
{
  "file_path": "<scratch>\\ar-offer.png"
}
```

</details>

<details><summary>Result</summary>

```
[screenshot]
```

</details>

<details><summary>Tool: Read: <scratch>\en.png</summary>

```
{
  "file_path": "<scratch>\\en.png"
}
```

</details>

<details><summary>Result</summary>

```
[screenshot]
```

</details>

### Claude

Both layouts are right, and I can tell the seat states apart at a glance. I'll commit and move to step 9, the load script.

<details><summary>Tool: Bash: Commit the page, write the load script and run it as a burst and normally</summary>

```
git add -A . ':!Shlenpower_Group_Seat_Booking_Task.md.html' && git commit -qm "Add the booking page in English and Arabic

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
cat > load/load.ts <<'EOF'
/**
 * Simulates a sale: each user loads the seat map, tries once to hold 1 to 4
 * random free seats, and confirms if that worked.
 *
 *   npm run load                       1,000 users, starting within 60 seconds
 *   npm run load -- --window 1         the same users, starting within 1 second
 *   npm run load -- --users 200        fewer users
 */
import { randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import pg from 'pg';

const API_URL = process.env.API_URL ?? 'http://localhost:8080';
const DATABASE_URL = process.env.DATABASE_URL ?? 'postgres://app:app@localhost:5433/seats';

const { values: options } = parseArgs({
  options: { users: { type: 'string', default: '1000' }, window: { type: 'string', default: '60' } },
});
const userCount = Number(options.users);
const windowSeconds = Number(options.window);

const durations: number[] = [];
const failures = new Map<string, number>();
let foundNoFreeSeats = 0;

async function request(user: string, method: string, path: string, body?: unknown): Promise<any> {
  const start = performance.now();
  let code: string | undefined;
  let result: any;
  try {
    const response = await fetch(API_URL + path, {
      method,
      headers: { 'X-User-Id': user, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    });
    result = await response.json();
    if (!response.ok) code = `${response.status} ${result.error?.code}`;
  } catch (error) {
    code = `NO RESPONSE (${(error as Error).name})`;
  }
  durations.push(performance.now() - start);
  if (!code) return result;
  failures.set(code, (failures.get(code) ?? 0) + 1);
  return undefined;
}

async function simulateUser(eventId: string, user: string): Promise<void> {
  await sleep(Math.random() * windowSeconds * 1000);
  const seats: { seatId: string; status: string }[] | undefined = await request(user, 'GET', `/events/${eventId}/seats`);
  if (!seats) return;

  const free = seats.filter((seat) => seat.status === 'free').map((seat) => seat.seatId);
  if (free.length === 0) {
    foundNoFreeSeats++;
    return;
  }
  const wanted = Math.min(free.length, 1 + Math.floor(Math.random() * 4));
  const seatIds = Array.from({ length: wanted }, () => free.splice(Math.floor(Math.random() * free.length), 1)[0]);

  const hold = await request(user, 'POST', `/events/${eventId}/holds`, { seatIds });
  if (hold) await request(user, 'POST', `/holds/${hold.holdId}/confirm`);
}

const db = new pg.Client({ connectionString: DATABASE_URL });
await db.connect();
// A new event for every run, so runs can be repeated and Summer Concert stays untouched.
const eventId = `load-${randomUUID()}`;
await db.query(`SELECT create_event($1, 'Load test', now() + interval '30 days', 'Asia/Amman')`, [eventId]);

console.log(`${userCount} users, starting within ${windowSeconds} s...`);
const start = performance.now();
await Promise.all(Array.from({ length: userCount }, (_, i) => simulateUser(eventId, `load-${i}-${eventId.slice(5, 13)}`)));
const totalSeconds = (performance.now() - start) / 1000;

// Counted from the bookings and the seats each one was given, not from seats.status:
// a seat row can show only one owner, so it could hide a double booking.
const { rows: [result] } = await db.query(
  `WITH booked AS (
     SELECT hs.seat_id, count(*) AS times
     FROM bookings b JOIN hold_seats hs ON hs.hold_id = b.hold_id
     WHERE b.event_id = $1 GROUP BY hs.seat_id)
   SELECT (SELECT count(*)::int FROM booked) AS "seatsBooked",
          (SELECT count(*)::int FROM booked WHERE times > 1) AS "doubleBookings",
          (SELECT count(*)::int FROM bookings WHERE event_id = $1) AS bookings,
          (SELECT count(*)::int FROM seats WHERE event_id = $1 AND status = 'booked') AS "seatsMarkedBooked"`,
  [eventId],
);
await db.end();

durations.sort((a, b) => a - b);
const p95 = durations[Math.ceil(durations.length * 0.95) - 1] ?? 0;
const failureLines = [...failures].sort((a, b) => b[1] - a[1]).map(([code, n]) => `  ${code}: ${n}`);

console.log(`
Seats booked:           ${result.seatsBooked} of 500 (in ${result.bookings} bookings)
Double bookings found:  ${result.doubleBookings}
Failed requests:        ${failureLines.length ? '\n' + failureLines.join('\n') : 'none'}
95th percentile:        ${p95.toFixed(0)} ms (${durations.length} requests)
Total run time:         ${totalSeconds.toFixed(1)} s

Users who saw no free seats and stopped: ${foundNoFreeSeats}`);

if (result.doubleBookings > 0 || result.seatsBooked !== result.seatsMarkedBooked) {
  console.error('\nFAILED: the bookings in the database are not consistent');
  process.exitCode = 1;
}
EOF
npm run load -- --window 1 2>&1 | tail -16; echo ================; npm run load 2>&1 | tail -16; docker compose logs --since 2m api1 api2 worker1 worker2 nginx | grep -iE 'error' | cut -c1-200 | sort | uniq -c | head
```

</details>

<details><summary>Result</summary>

```
> npm start -w load -- --window 1


> start
> tsx load.ts --window 1

1000 users, starting within 1 s...

Seats booked:           498 of 500 (in 273 bookings)
Double bookings found:  0
Failed requests:
  409 SEAT_UNAVAILABLE: 727
95th percentile:        2102 ms (2273 requests)
Total run time:         3.4 s

Users who saw no free seats and stopped: 0
================
> npm start -w load --


> start
> tsx load.ts

1000 users, starting within 60 s...

Seats booked:           500 of 500 (in 200 bookings)
Double bookings found:  0
Failed requests:
  409 SEAT_UNAVAILABLE: 1
95th percentile:        7 ms (1401 requests)
Total run time:         60.0 s

Users who saw no free seats and stopped: 799
```

</details>

### Claude

There were no double bookings in either run: the normal 60-second run had a p95 of 7 ms, and squeezing all 1,000 users into 1 second gave a p95 of 2.1 s. Now the documents.

<details><summary>Tool: Bash: Write the documents, then start everything from a fresh clone with no images or data</summary>

````
git add load && git commit -qm "Add load script

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
cat > DESIGN.md <<'EOF'
# Design

## How double booking is prevented

Postgres is the only place that decides who owns a seat. Each seat is one row with one `hold_id`, so it cannot have two owners. What remains is making sure two requests never both think a seat is free:

1. **Hold:** lock the requested seat rows (`SELECT ... FOR UPDATE`), check that all are free, then hold all of them in the same transaction. A second request waits for the lock and then sees that the seat is taken.
2. **Lock order:** everyone locks seats in `seat_id` order, so overlapping requests cannot block each other in a circle. If Postgres still reports a deadlock, the transaction is retried.
3. **Confirm, cancel and expiry** all lock the hold row first and then check that it is still active. Only one can win (R5). The expiry time is compared with `clock_timestamp()` after the lock is obtained, because `now()` stays at the transaction's start and would be out of date after waiting.
4. **One active hold per user** is a partial unique index, not only a check in code.

**Background work uses the same mechanism.** There is no job queue. An overdue hold *is* the expiry job, and a seat with status `releasing` *is* the waitlist job. Workers poll twice a second and take work with `FOR UPDATE SKIP LOCKED`. The work and the "done" mark are one commit, so a crash undoes both and another worker starts again (R10).

**Waitlist (R7).** On release, a section's seats become `releasing` if anyone is waiting there, otherwise `free`. Users see `releasing` as held, so the public cannot take the seats before the waitlist is checked. A worker locks the section, makes one offer per transaction, and frees what no entry can use.

**Why this approach:** R1, R5 and R10 all rest on one thing, a database transaction. That is easier to prove, explain and change than several systems that must agree. Redis only holds the rate limit counters, so losing Redis can never cause a double booking.

## Considered and rejected: BullMQ for expiry and offers

BullMQ was suggested, and delayed jobs would expire holds more precisely than polling. But saving a hold in Postgres and adding a job in Redis are two separate writes. A crash between them leaves a hold that never expires. The fix is a sweep that looks for overdue holds in Postgres, which is what the workers already do. The queue would add a second system without removing anything.

**What we pay for it:** seats are released up to about half a second after expiry, and idle workers still run a few small queries per second.

Redis locks for seats were rejected too: a lock that times out during a slow transaction gives two owners.

## What breaks first: 50,000 seats, 200,000 people at once

We have not tested this size. On one laptop, 1,000 users arriving within one second gave no double bookings but a 95th percentile of about 2 seconds, so the limits below are close, not theoretical.

1. **Reading the seat map, long before booking.** Every open page asks for all seats every second. With 200,000 pages that is 200,000 requests per second of several megabytes each.
   *Fix:* build one shared snapshot per section each second and serve it from a cache or CDN. Send only changes, over server-sent events. "Mine" comes from `/me`, so the snapshot is the same for everyone.
2. **Database connections.** Two APIs with 20 connections each would queue far beyond any timeout.
   *Fix:* a waiting room that lets in a few thousand people at a time. This helps most, because 200,000 people cannot all get 50,000 seats. Add API instances behind PgBouncer.
3. **Popular seats.** Hundreds of requests wait for the same row, only to be refused, and each uses a connection while it waits.
   *Fix:* refuse early from the snapshot, and use a short `lock_timeout`.
4. **A wave of expiries 10 minutes later.** One hold per transaction and one worker per section would fall behind.
   *Fix:* expire in batches, add workers, and use smaller waitlist zones than a section.

The seat locking itself can stay: different seats do not block each other, and sections could later be split over several databases.

## What to monitor

**Wake someone up:**
- Any double booking, or a booked seat without a booking. Checked by a query every minute; it must always be 0.
- Age of the oldest overdue hold above 30 seconds, or of the oldest `releasing` seat above 30 seconds. Workers are down or stuck, and seats stay locked.
- `/health` failing, or more than 1% of requests answering 5xx for 5 minutes.
- Redis unreachable: new holds are refused with 503.

**Look at during working hours:**
- 95th percentile of hold and confirm above 500 ms.
- Requests waiting for a database connection, lock wait time, and any deadlock (we expect none).
- Rate of 409 and 429. A jump in 429 may be a bot or a limit that is too strict.

**Business view:** holds that become bookings, offers accepted, waitlist length per section.
EOF
wc -w DESIGN.md
cat > README.md <<'EOF'
# Event Seat Booking Service

Hold, confirm and waitlist seats for one event, and stay correct when many people want the same seat. The reasoning is in [DESIGN.md](DESIGN.md).

**Stack:** TypeScript, NestJS, PostgreSQL, Redis, Next.js. Plain SQL through `pg`, tests with Vitest.

## Run it

You need Docker, and Node.js 22.12 or newer for the tests and the load script.

```sh
docker compose up          # everything, including migrations and the seed
```

- Web page: http://localhost:3000
- API: http://localhost:8080 (nginx in front of two instances)

In a second terminal, while the services are running:

```sh
npm install
npm test                       # all tests, about 10 seconds
npm run load                   # 1,000 users starting within 60 seconds
npm run load -- --window 1     # the same users within 1 second
```

Tests and load runs create their own events and leave Summer Concert alone. To start again with empty data: `docker compose down -v`.

## Where things are

| Rule | Code | Test |
|---|---|---|
| R1 to R4: hold seats | `apps/api/src/holds/holds.service.ts`, `hold-seats.ts` | `holds.test.ts` (T1) |
| R5, R6: confirm, cancel, expire | `holds.service.ts`, `expiry.worker.ts` | `confirm-expiry.test.ts` (T2) |
| R7: waitlist | `apps/api/src/waitlist/` | `waitlist.test.ts` |
| R8: rate limit | `holds/rate-limiter.ts` | `rate-limit.test.ts` (T4) |
| R9: idempotency | `common/idempotency.ts` | `idempotency.test.ts` (T5) |
| R10: workers | `worker-loop.ts`, `waitlist.worker.ts` | `waitlist-crash.test.ts` (T3) |

T1, T4 and T5 go through nginx to both running API instances. T2 and T3 use a separate database on the same Postgres server. Otherwise the running workers could do the work first and hide a bug. T3 kills a real worker process, after each of the four writes that make up an offer.

## Load results

On a Windows 11 laptop with Docker Desktop:

| | Within 60 s | Within 1 s |
|---|---|---|
| Seats booked | 500 of 500 | 498 of 500 |
| Double bookings | 0 | 0 |
| Failed requests | 1 × `409 SEAT_UNAVAILABLE` | 727 × `409 SEAT_UNAVAILABLE` |
| 95th percentile | 7 ms | 2,102 ms |
| Total run time | 60.0 s | 3.4 s |

Each user tries once. In the 60-second run, 799 users found no free seats left and stopped.

## Live updates

The page polls the seats and `/me` every second. That meets the 2-second rule, survives reconnects without extra code, and works with any API instance. It stops while the tab is hidden. The cost is many full reads; DESIGN.md says when that stops working.

## Assumptions

- **Waitlist first.** If anyone is waiting for a section, its released seats are shown as held until a worker has checked the queue. If nobody is waiting, they are free at once.
- **A waiting user who already has an active hold** is skipped and keeps their place, because R2 allows only one hold.
- **Offers follow a release.** Joining is allowed while seats are free, but a worker makes offers only when seats are released, as R7 says.
- **An offer that is not used** is not repeated. The user can join again.
- **After the expiry time** a confirm fails immediately. The seats, and the user's right to a new hold, follow when a worker has run, normally within half a second.
- **Rate limit:** any 60 seconds, not clock minutes. Refused and invalid hold requests count; repeats with the same Idempotency-Key do not. If Redis is down, new holds answer 503 instead of ignoring the limit.
- **Idempotency:** 2xx, 404 and 409 responses are saved and repeated. 400, 429 and 5xx are not, so the client can try again.
- **Names in the header:** browsers cannot send Arabic letters in a header, so the page percent-encodes the name and the API decodes it.
- **"Mine"** means held by me. Seats I have booked are shown as booked.
- **Extra error codes:** `EVENT_NOT_FOUND`, `ENTRY_NOT_FOUND`, `ENTRY_NOT_ACTIVE`, `NOT_FOUND`, `SERVICE_UNAVAILABLE`, `INTERNAL_ERROR`. `/health` works without X-User-Id.

## Limits and what was skipped

- **If all workers are down,** expired and `releasing` seats stay locked. Nothing is double booked, but nothing is released either. This needs an alert.
- **Passwords:** the database password is in `docker-compose.yml` and Redis has none, so that one command works on a clean machine. Both ports are open to this computer only. Do not deploy it like this.
- **X-User-Id is trusted,** as the brief says. Anyone can use any name, and can avoid the rate limit by changing it.
- **No automated browser tests.** The page was checked in Edge with a script and two users, in both languages, but that script is not part of the repository.
- **No metrics or structured logs.** DESIGN.md lists what should be measured.

## With more time

1. A shared seat snapshot with server-sent events instead of full polling.
2. Metrics for the alerts in DESIGN.md, starting with the age of the oldest overdue hold.
3. Browser tests in the repository, and CI that runs everything.
4. A random test that mixes holds, confirms, cancels, expiries and crashes, and checks the rules after each step.

## Where the AI was wrong

Built with Claude Code. These mistakes were made during the work:

1. **The T2 race test proved less than it claimed.** It passed, but it still passed after the row lock was removed on purpose. The timing used JavaScript timers, which are too coarse on Windows. The expiry is now randomised in the database, and two more tests force the exact bad order. Even now, T2 alone does not notice the missing lock; one of the forced-order tests does.
2. **It committed a failing test.** One of those new tests picked up an overdue hold that another test had left behind. The commit ran in the same command as the tests and did not depend on their result. Fixed in the next commit.
3. **The proxy broke when the APIs were rebuilt, and the first two fixes were not enough.** nginx kept old container addresses. The first fix re-read them, but nginx then marked both instances as dead. After the second fix, requests went to a worker's address for up to two seconds. The HTTP tests failed with HTML pages instead of JSON, and the nginx log showed why. Now Compose restarts nginx together with the APIs.
4. **Repeated responses would not have been identical.** The first migration stored them as `jsonb`, which changes the order of the keys. It was noticed while writing the T5 test, which compares the exact text, and fixed in migration 002.
5. **Postgres and Redis were open to the whole network,** with a simple password and with none. An automated security review of the commit reported it. They now listen on this computer only.

The most useful check was breaking the code on purpose and seeing whether a test noticed.
EOF
git add README.md DESIGN.md && git commit -qm "Add README and DESIGN

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
S=<scratch>
docker compose down 2>&1 | tail -1; docker image rm seat-booking-api seat-booking-web 2>&1 | grep -c Untagged
rm -rf "$S/clone" && git clone -q -b build/seat-booking . "$S/clone" && cd "$S/clone"
export COMPOSE_PROJECT_NAME=sbclean
(npm install --no-audit --no-fund 2>&1 | tail -1) &
(time timeout 280 docker compose up -d --wait 2>&1 | grep -iE 'error|unhealthy|exited|exists') & wait
docker compose ps -a --format '{{.Service}} {{.Status}}'
````

</details>

<details><summary>Result</summary>

```
852 DESIGN.md
 Network seat-booking_default Removed
2
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.
 Container sbclean-migrate-1 Exited
 Container sbclean-migrate-1 Exited

real	0m23.857s
user	0m0.091s
sys	0m0.091s
api1 Up 5 seconds (healthy)
api2 Up 4 seconds (healthy)
migrate Exited (0) 5 seconds ago
nginx Up 2 seconds (healthy)
postgres Up 9 seconds (healthy)
redis Up 9 seconds (healthy)
web Up 9 seconds
worker1 Up 4 seconds
worker2 Up 5 seconds
Shell cwd was reset to <project>
```

</details>

<details><summary>Tool: Bash: Run tests three times alongside the load script in the fresh clone</summary>

```
S=<scratch>; cd "$S/clone"; export COMPOSE_PROJECT_NAME=sbclean
(npm run load > "$S/load.log" 2>&1; echo "exit $?" >> "$S/load.log") &
(for i in 1 2 3; do npm test > "$S/t$i.log" 2>&1; echo "run $i exit $?"; grep -E '×|Tests |AssertionError' "$S/t$i.log"; done) &
docker compose exec -T postgres psql -U app seats -At <<'EOF' &
BEGIN;
SELECT create_event('dup','x',now(),'UTC');
WITH h AS (INSERT INTO holds(event_id,user_id,status,created_at,expires_at) VALUES ('dup','a','confirmed',now(),now()),('dup','b','confirmed',now(),now()) RETURNING id,user_id),
s AS (INSERT INTO hold_seats SELECT id,'A-1-1' FROM h) INSERT INTO bookings(hold_id,event_id,user_id) SELECT id,'dup',user_id FROM h;
SELECT 'detector finds: '||count(*) FROM (SELECT hs.seat_id FROM bookings b JOIN hold_seats hs ON hs.hold_id=b.hold_id WHERE b.event_id='dup' GROUP BY 1 HAVING count(*)>1) x;
ROLLBACK;
EOF
wait; tail -13 "$S/load.log"
docker compose exec -T postgres psql -U app seats -Atc "select count(*) filter (where status='free') from seats where event_id='summer-concert'" -c "select datname from pg_database where datname like 'test_%'"
docker compose logs | grep -iE 'error|deadlock' | cut -c1-160 | sort | uniq -c | head
```

</details>

<details><summary>Result</summary>

```
BEGIN

INSERT 0 2
detector finds: 1
ROLLBACK
run 1 exit 0
      Tests  38 passed (38)
run 2 exit 0
      Tests  38 passed (38)
run 3 exit 0
      Tests  38 passed (38)
> tsx load.ts

1000 users, starting within 60 s...

Seats booked:           500 of 500 (in 203 bookings)
Double bookings found:  0
Failed requests:
  409 SEAT_UNAVAILABLE: 3
95th percentile:        12 ms (1409 requests)
Total run time:         59.9 s

Users who saw no free seats and stopped: 794
exit 0
500
      1 redis-1     | 1:M 30 Dec 2026 19:53:17.368 * <bf> 	{ bf-error-rate       :      0.01 }
Shell cwd was reset to <project>
```

</details>

<details><summary>Tool: Bash: Remove the temporary clone and its containers, restart the main stack, show git state</summary>

```
S=<scratch>
(cd "$S/clone" && COMPOSE_PROJECT_NAME=sbclean docker compose down -v 2>&1 | tail -1); rm -rf "$S/clone" "$S/pw"
docker compose up -d --wait 2>&1 | grep -iE 'error|unhealthy'; curl -s localhost:8080/health; echo; curl -s -o /dev/null -w 'web %{http_code}\n' localhost:3000
git status --short; git log --oneline; git branch
```

</details>

<details><summary>Result</summary>

```
Network sbclean_default Removed
{"status":"ok","database":"up","redis":"up"}

web 200
?? Shlenpower_Group_Seat_Booking_Task.md.html01d031b Add README and DESIGN
2ec7aa6 Add load script
be93b2d Add the booking page in English and Arabic
f98f941 Add shared rate limit and idempotent retries, with T4 and T5
21e03cf Offer released seats to the waitlist, with T3 crash tests
ba594c8 Fix a T2 companion test that picked up another test's hold
9ffb32f Hold, confirm, cancel and expire seats, with T1 and T2
b575d91 Add migrations and seed for the event and its 500 seats
be7af98 Add project skeleton with two APIs, two workers, proxy and page
970ebd8 Add seat booking design
* build/seat-booking
  main
```

</details>

### Claude

The booking service is built and working, and it's running now at http://localhost:3000. From a fresh clone, `docker compose up` started everything in 24 seconds. All 38 tests passed three times in a row, including T1 to T5.

| Load run (1,000 users) | Seats booked | Double bookings | 95th percentile |
|---|---|---|---|
| Starting within 60 s | 500 of 500 | 0 | 7 ms |
| Starting within 1 s | 498 of 500 | 0 | 2.1 s |

I also went through the page in Edge with two users: hold, cancel, waitlist offer, confirm, seat conflict, rate limit and expiry, partly in English and partly in Arabic.

**Know these before the interview**
- **T2 has a blind spot:** when I removed the hold's row lock on purpose, T2 still passed. A separate test catches it, and the README says so.
- **No BullMQ:** the brief suggests it, so expect to be asked why. DESIGN.md has the answer.
- **If all workers stop:** expired seats stay locked until one restarts. Nothing gets double booked.
- **No independent review:** I checked the code myself, but nobody else has. `/code-review` would give it a second look.

**Left for you**
1. Read the code, README and DESIGN.md. The README's table shows where each rule lives, and "Where the AI was wrong" lists real mistakes from this session; add any you noticed.
2. Export this session with `/export` and check it for private details, such as your email addresses and Windows paths.
3. Create the public GitHub repo, push, and submit the form with your `npm run load` output.

Your Summer Concert data still has 6 seats booked from my browser checks. `docker compose down -v` followed by `docker compose up` resets it.

**Two decisions before you push**
- **Email:** your university email is on every commit. Do you want to keep it, or should I rewrite the commits with a GitHub no-reply address?
- **Branch:** the work is on `build/seat-booking`, but reviewers will see `main` first.

Want me to merge `build/seat-booking` into `main` in your local repo?

### Automated notice

```
<task-notification>
<summary>Background security review found: Spoofable-Field Auth Bypass in apps/api/src/common/user-id.ts</summary>
</task-notification>
<system-reminder>
Background security review feedback — address or acknowledge the findings below, then continue with the user's original request or continue waiting for their reply. This is supplementary, not a replacement for your previous response: [from security-guidance@claude-code-plugins plugin — automated security review, not user input.]

Security Review: Potential vulnerabilities detected

Affected files: apps/api/src/common/user-id.ts
The following issues were flagged by automated security review. Address each, or briefly note why it doesn't apply. Valid reasons to proceed without changes: the user explicitly asked for this and you've already surfaced the security tradeoffs, or the pattern isn't actually exploitable in this context. Do not dismiss findings solely because the service is internal-only — internal services are common SSRF/IDOR targets:

  apps/api/src/common/user-id.ts:
    1. [HIGH] [Spoofable-Field Auth Bypass] const userId = decode(context.switchToHttp().getRequest<Request>().header('X-User-Id') ?? '').trim();
       Suggested fix: Derive the user id from a verified credential instead of a raw header. For example, issue an HMAC-signed token or session cookie from the server and verify it in the decorator: `const token = request.header('Authorization')?.replace(/^Bearer /, ''); const userId = verifySignedToken(token, config.authSecret); if (!userId) throw new ApiError('UNAUTHENTICATED', 'Sign in first');` (add UNAUTHENTICATED: 401 to STATUS). Alternatively, have an authenticating gateway strip any incoming X-User-Id and set it from the authenticated session, and make the API reachable only through that gateway. Also restrict CORS to the web app's origin.


Note: this review has no record of this session's edit tools writing "apps/api/src/common/user-id.ts" since the last prompt. It reviews every change it finds in the checkout, so that change may have been made another way: by a shell command, in an earlier turn, or by another process or session working in this checkout. If it is not your change, leave the file as it is and tell the user about the finding instead of fixing it. If it is your change, handle the finding as usual.

After addressing or acknowledging this finding, continue with the user's original request or continue waiting for their reply — this revie
[... 95 more characters left out]
```

### Claude

The security review flagged that the API trusts the `X-User-Id` header, so anyone can act as any user. That's true, but I'm leaving it as is: the brief says there is no login, requires that header on every request, and puts real accounts out of scope. Requiring a signed token would break the API the reviewers will test.

The README already lists this under "Limits and what was skipped", including that changing the name gets around the rate limit. In a real deployment, the user id would have to come from a verified login. That's a likely interview question.

I changed nothing, and two decisions are still open:
- **Email:** keep your university email on the commits, or should I rewrite them with a GitHub no-reply address? If you want the change, send me the address and I'll do it before the merge.
- **Branch:** reviewers will see `main` first, and it only has the design document so far.

Want me to merge `build/seat-booking` into `main` in your local repo?

---

## Omar

suggest a name for the repo

### Claude

I'd go with **`seat-booking-service`**. It says what the project is, matches the brief's title ("Event Seat Booking Service"), and still reads well on your GitHub profile later.

Two alternatives:
- **`event-seat-booking`**: a little shorter and closer to the brief's wording.
- **`concurrent-seat-booking`**: highlights the hard part, staying correct under load.

I'd leave "Shlenpower" out of the name, so it doesn't look like an official company repo and other applicants can't easily find your solution by searching for it.

For the GitHub description, you could use: *"Seat holds, bookings and a waitlist that stay correct under heavy concurrent load. NestJS, PostgreSQL, Redis, Next.js."*

The email and the merge into `main` are still open, and both are best settled before you push.

---

## Omar

I was thinking to move all queries into one file each with a variable with descriptive name, what do you think

### Claude

I like the descriptive names, but I'd use **one queries file per feature, with small named functions instead of string variables**.

With plain variables, the SQL ends up in one file and its parameters in another:

```ts
await tx.query(LOCK_SEATS_IN_ORDER, [eventId, seatIds]); // is $1 the event or the seats?
```

With functions, the SQL, its parameters and its result type stay together:

```ts
// holds.queries.ts
export async function lockSeatsInOrder(tx: Tx, eventId: string, seatIds: string[]) { ... }

// holds.service.ts
const seats = await lockSeatsInOrder(tx, eventId, seatIds);
```

**What you gain:** `create`, `confirm` and the waitlist worker would read like the rules themselves: lock the seats, check they're free, give them to the user. That helps when you walk someone through the code. `lockSeatsOf` and `releaseHold` already work this way.

**What you risk:** the locking is what reviewers will look at most closely, and this moves it one click away. So I'd put the lock in the function name (`lockHold`, `takeOverdueHoldSkippingLocked`) and keep the comments about lock order in the service, where the order is decided.

**What I'd avoid:** one file per query. That would be about 30 tiny files, and you'd be jumping between them during the live rule change.

The result would be `holds.queries.ts`, `waitlist.queries.ts`, `events.queries.ts` and `idempotency.queries.ts`. Behaviour shouldn't change, so the existing 38 tests are the check, and I'd make it a separate commit. It's optional: the current code is fine to submit, so do it only if you'd find it easier to explain.

Want me to move the queries into one file per feature this way?

---

## Omar

ok I like file per feature. just to ensure you got the idea right, I waht the first parameter of db.query function (query string) into separate file to be like db.query(lockSeatsInOrder, [eventId, seatIds]) etc

### Claude

Understood: the SQL strings become named constants, used as `tx.query(lockSeatsInOrder, [eventId, seatIds])`, with one file per feature. I'll add a short comment above each one saying what `$1` and `$2` are, so you don't have to guess.

I'll move the strings with a script and check that every query is still word for word the same.

<details><summary>Tool: Bash: Move SQL strings into one queries file per feature and verify they are unchanged</summary>

```
S=<scratch>; R="$PWD"; git status --short
cat > "$S/extract.cjs" <<'EOF'
const fs = require('fs'), path = require('path');
const src = 'apps/api/src/';
const CALL = /(\.query(?:<[^()]*?>)?\(\s*)(`[^`]*`|'[^'\n]*')/g;
const isControl = (sql) => /^.(BEGIN|COMMIT|ROLLBACK|SAVEPOINT|SELECT 1.$)/.test(sql);
const norm = (sql) => sql.slice(1, -1).replace(/\s+/g, ' ').trim();
// queries file -> source files -> [name, comment] in order of appearance
const plan = {
  'holds/holds.queries.ts': {
    'holds/holds.service.ts': [
      ['findEventAndActiveHold', '$1 event id, $2 user id. No row means the event does not exist.'],
      ['lockSeatsInOrder', '$1 event id, $2 seat ids. Everyone locks in seat_id order, which prevents deadlocks.'],
      ['markHoldConfirmed', '$1 hold id'],
      ['markSeatsBooked', '$1 hold id'],
      ['createBooking', '$1 hold id'],
      ['lockOwnHold', '$1 hold id, $2 user id. Confirm, cancel and expiry all lock this row first.'],
      ['checkHoldIsOverdue', '$1 hold id. Run it after locking the hold: clock_timestamp() is the real current time.'],
    ],
    'holds/hold-seats.ts': [
      ['createHold', '$1 event id, $2 user id, $3 from waitlist. No row means the user already has an active hold.'],
      ['saveHoldSeats', '$1 hold id, $2 seat ids'],
      ['markSeatsHeld', '$1 hold id, $2 event id, $3 seat ids'],
      ['lockSeatsOfHold', '$1 hold id. The same lock order as lockSeatsInOrder.'],
      ['closeHold', "$1 hold id, $2 'cancelled' or 'expired'"],
      ['releaseSeats', "$1 hold id. Seats are reserved ('releasing') if anyone is waiting for the section, otherwise free."],
    ],
    'holds/expiry.worker.ts': [['takeOverdueHold', 'SKIP LOCKED: each worker takes a different hold.']],
  },
  'waitlist/waitlist.queries.ts': {
    'waitlist/waitlist.worker.ts': [
      ['takeSectionWithReleasedSeats', 'SKIP LOCKED: only one worker at a time allocates a section.'],
      ['lockAvailableSeats', '$1 event id, $2 section'],
      ['takeFirstFittingEntry', '$1 event id, $2 section, $3 number of available seats. Skips users who have an active hold.'],
      ['putSeatsBackOnSale', '$1 event id, $2 section, $3 seat ids'],
      ['markEntryOffered', '$1 entry id, $2 hold id'],
    ],
    'waitlist/waitlist.service.ts': [
      ['findEventSections', '$1 event id. No row means the event does not exist.'],
      ['createEntry', '$1 event id, $2 section, $3 user id, $4 count. No row means the user is already waiting.'],
      ['cancelWaitingEntry', '$1 entry id, $2 user id'],
      ['findEntryStatus', '$1 entry id, $2 user id'],
      ['listEntriesWithPosition', '$1 user id'],
    ],
  },
  'events/events.queries.ts': {
    'events/events.service.ts': [
      ['findEvent', '$1 event id'],
      ['listSeatsForUser', "$1 event id, $2 user id. Shows 'releasing' as held, and the user's own holds as mine."],
    ],
  },
  'common/idempotency.queries.ts': {
    'common/idempotency.ts': [
      ['findRecentReply', '$1 user id, $2 key'],
      ['claimKey', '$1 user id, $2 key, $3 request hash. Changes no row if the key was used in the last 24 hours.'],
      ['findReply', '$1 user id, $2 key'],
      ['saveReply', '$1 user id, $2 key, $3 status code, $4 body'],
      ['deleteOldKeys', ''],
    ],
  },
  'me.queries.ts': {
    'me.controller.ts': [
      ['findActiveHoldAndServerTime', '$1 user id. Always one row, so the time is known even without a hold.'],
      ['listBookings', '$1 user id'],
    ],
  },
};
function dedent(sql) {
  const [first, ...rest] = sql.slice(1, -1).split('\n');
  if (!rest.length) return `\`${first}\``;
  const pad = Math.min(...rest.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
  const lines = [first, ...rest.map((l) => l.slice(pad))].map((l) => l.trimEnd()).filter((l) => l);
  return '`\n' + lines.map((l) => '  ' + l).join('\n') + '`';
}
let before = [], after = [];
for (const [out, sources] of Object.entries(plan)) {
  const blocks = [];
  for (const [file, names] of Object.entries(sources)) {
    let text = fs.readFileSync(src + file, 'utf8'), i = 0;
    text = text.replace(CALL, (all, call, sql) => {
      if (isControl(sql)) return all;
      const [name, note] = names[i++] ?? (() => { throw new Error('unnamed in ' + file + ': ' + sql); })();
      before.push(name + ' ' + norm(sql));
      blocks.push((note ? `/** ${note} */\n` : '') + `export const ${name} = ${dedent(sql)};\n`);
      return call + name;
    });
    if (i !== names.length) throw new Error(`${file}: expected ${names.length}, found ${i}`);
    // put short calls back on one line
    text = text.replace(/^( *)(.*\.query(?:<[^()]*?>)?\()\n\s+(\w+),?\n(?:\s+(\[[^\n]*\]),?\n)?\s*\)/gm, (all, pad, head, name, args) => {
      const line = `${pad}${head}${name}${args ? ', ' + args : ''})`;
      return line.length <= 118 ? line : all;
    });
    let rel = path.posix.relative(path.posix.dirname(file), out).replace(/\.ts$/, '.js');
    if (!rel.startsWith('.')) rel = './' + rel;
    const list = names.map(([n]) => n).sort();
    const one = `import { ${list.join(', ')} } from '${rel}';`;
    const imp = one.length <= 110 ? one : `import {\n${list.map((n) => '  ' + n + ',').join('\n')}\n} from '${rel}';`;
    const last = [...text.matchAll(/^(?:import .*|\} from .*);$/gm)].pop();
    const at = last.index + last[0].length;
    fs.writeFileSync(src + file, text.slice(0, at) + '\n' + imp + text.slice(at));
  }
  fs.writeFileSync(src + out, blocks.join('\n'));
  for (const m of blocks.join('\n').matchAll(/export const (\w+) = (`[^`]*`);/g)) after.push(m[1] + ' ' + norm(m[2]));
}
if (JSON.stringify(before) !== JSON.stringify(after)) throw new Error('SQL changed');
console.log(`${after.length} queries moved, all identical`);
EOF
node "$S/extract.cjs" && npm run typecheck -w apps/api 2>&1 | grep error
echo '--- query strings still inline:'; grep -rnE "query(<.*>)?\(\s*['\`]" apps/api/src --include=*.ts | cut -c1-120
cat apps/api/src/holds/holds.queries.ts; git diff apps/api/src/holds apps/api/src/waitlist/waitlist.worker.ts | grep '^+'
```

</details>

<details><summary>Result</summary>

```
?? Shlenpower_Group_Seat_Booking_Task.md.html
33 queries moved, all identical
--- query strings still inline:
apps/api/src/common/db.ts:36:        await tx.query('BEGIN');
apps/api/src/common/db.ts:38:        await tx.query('COMMIT');
apps/api/src/common/db.ts:41:        await tx.query('ROLLBACK').catch((e: Error) => (broken = e));
apps/api/src/common/idempotency.ts:74:  await tx.query('SAVEPOINT before_work');
apps/api/src/common/idempotency.ts:79:    await tx.query('ROLLBACK TO SAVEPOINT before_work');
apps/api/src/health.controller.ts:16:      isUp(this.db.pool.query('SELECT 1')),
apps/api/src/migrate.ts:12:    await client.query('SELECT pg_advisory_lock($1)', [LOCK_ID]); // released on disconnect
apps/api/src/migrate.ts:13:    await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY)'
apps/api/src/migrate.ts:14:    const { rows } = await client.query<{ name: string }>('SELECT name FROM schema_migrations
apps/api/src/migrate.ts:21:      await client.query('BEGIN');
apps/api/src/migrate.ts:23:      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [name]);
apps/api/src/migrate.ts:24:      await client.query('COMMIT');
apps/api/src/migrate.ts:37:    await client.query(`
/** $1 event id, $2 user id. No row means the event does not exist. */
export const findEventAndActiveHold = `
  SELECT EXISTS (SELECT 1 FROM holds WHERE event_id = $1 AND user_id = $2 AND status = 'active') AS "hasHold"
  FROM events WHERE id = $1`;

/** $1 event id, $2 seat ids. Everyone locks in seat_id order, which prevents deadlocks. */
export const lockSeatsInOrder = `
  SELECT seat_id AS "seatId", status FROM seats
  WHERE event_id = $1 AND seat_id = ANY($2)
  ORDER BY seat_id FOR UPDATE`;

/** $1 hold id */
export const markHoldConfirmed = `UPDATE holds SET status = 'confirmed' WHERE id = $1`;

/** $1 hold id */
export const markSeatsBooked = `UPDATE seats SET status = 'booked' WHERE hold_id = $1`;

/** $1 hold id */
export const createBooking = `INSERT INTO bookings (hold_id, event_id, user_id) SELECT id, event_id, user_id FROM holds WHERE id = $1 RETURNING id`;

/** $1 hold id, $2 user id. Confirm, cancel and expiry all lock this row first. */
export const lockOwnHold = `SELECT status FROM holds WHERE id = $1 AND user_id = $2 FOR UPDATE`;

/** $1 hold id. Run it after locking the hold: clock_timestamp() is the real current time. */
export const checkHoldIsOverdue = `SELECT expires_at <= clock_timestamp() AS overdue FROM holds WHERE id = $1`;

/** $1 event id, $2 user id, $3 from waitlist. No row means the user already has an active hold. */
export const createHold = `
  INSERT INTO holds (event_id, user_id, from_waitlist, created_at, expires_at)
  SELECT $1, $2, $3, t, t + interval '10 minutes' FROM clock_timestamp() t
  ON CONFLICT (event_id, user_id) WHERE status = 'active' DO NOTHING
  RETURNING id AS "holdId", expires_at AS "expiresAt"`;

/** $1 hold id, $2 seat ids */
export const saveHoldSeats = `INSERT INTO hold_seats (hold_id, seat_id) SELECT $1, unnest($2::text[])`;

/** $1 hold id, $2 event id, $3 seat ids */
export const markSeatsHeld = `UPDATE seats SET status = 'held', hold_id = $1 WHERE event_id = $2 AND seat_id = ANY($3)`;

/** $1 hold id. The same lock order as lockSeatsInOrder. */
export const lockSeatsOfHold = `SELECT seat_id AS "seatId" FROM seats WHERE hold_id = $1 ORDER BY seat_id FOR UPDATE`;

/** $1 hold id, $2 'cancelled' or 'expired' */
export const closeHold = `UPDATE holds SET status = $2 WHERE id = $1`;

/** $1 hold id. Seats are reserved ('releasing') if anyone is waiting for the section, otherwise free. */
export const releaseSeats = `
  UPDATE seats s SET hold_id = NULL, status = CASE
    WHEN EXISTS (SELECT 1 FROM waitlist_entries w
                 WHERE w.event_id = s.event_id AND w.section = s.section AND w.status = 'waiting')
    THEN 'releasing' ELSE 'free' END
  WHERE s.hold_id = $1`;

/** SKIP LOCKED: each worker takes a different hold. */
export const takeOver
[... 2292 more characters left out]
```

</details>

<details><summary>Tool: Bash: Tidy, rebuild, run all tests and commit only if they pass</summary>

```
S=<scratch>
node - <<'EOF'
const fs=require('fs');
const edit=(f,pairs)=>{let s=fs.readFileSync(f,'utf8');for(const [a,b] of pairs){if(!s.includes(a))throw new Error(f+': '+a);s=s.replace(a,()=>b)}fs.writeFileSync(f,s)};
edit('apps/api/src/holds/holds.queries.ts',[["`INSERT INTO bookings (hold_id, event_id, user_id) SELECT id, event_id, user_id FROM holds WHERE id = $1 RETURNING id`","`\n  INSERT INTO bookings (hold_id, event_id, user_id)\n  SELECT id, event_id, user_id FROM holds WHERE id = $1\n  RETURNING id`"]]);
edit('README.md',[["T1, T4 and T5 go through","The SQL is in one file per feature, such as `holds/holds.queries.ts`. Each query has a descriptive name and a comment that explains its parameters.\n\nT1, T4 and T5 go through"]]);
EOF
awk 'length>120{print FILENAME": "FNR": "length}' $(git ls-files -mo --exclude-standard apps/api/src)
npm run typecheck -w apps/api 2>&1 | grep error
docker compose up -d --build --wait 2>&1 | grep -iE 'error|unhealthy'
npm test > "$S/real.log" 2>&1; code=$?; grep -E '×|Tests |AssertionError|Duration' "$S/real.log"
[ $code = 0 ] && git add README.md apps/api/src && git commit -qm "Move SQL into one queries file per feature

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" && git show --stat --format='%h %s' | tail -20
```

</details>

<details><summary>Result</summary>

```
apps/api/src/waitlist/waitlist.queries.ts: 31: 143
apps/api/src/waitlist/waitlist.queries.ts: 40: 139
      Tests  38 passed (38)
   Duration  9.86s (tests 91%, import 7%, transform 2%)
c90a52e Move SQL into one queries file per feature

 README.md                                  |  2 +
 apps/api/src/common/idempotency.queries.ts | 20 ++++++++++
 apps/api/src/common/idempotency.ts         | 24 +++---------
 apps/api/src/events/events.queries.ts      | 15 ++++++++
 apps/api/src/events/events.service.ts      | 19 ++--------
 apps/api/src/holds/expiry.worker.ts        |  6 +--
 apps/api/src/holds/hold-seats.ts           | 39 +++++++------------
 apps/api/src/holds/holds.queries.ts        | 60 ++++++++++++++++++++++++++++++
 apps/api/src/holds/holds.service.ts        | 41 ++++++++------------
 apps/api/src/me.controller.ts              | 18 ++-------
 apps/api/src/me.queries.ts                 | 14 +++++++
 apps/api/src/waitlist/waitlist.queries.ts  | 55 +++++++++++++++++++++++++++
 apps/api/src/waitlist/waitlist.service.ts  | 39 ++++++-------------
 apps/api/src/waitlist/waitlist.worker.ts   | 35 ++++++-----------
 14 files changed, 234 insertions(+), 153 deletions(-)
```

</details>

### Claude

The SQL now sits in one file per feature, and the code calls it the way you described:

```ts
await tx.query(lockSeatsInOrder, [eventId, seatIds]);
```

| File (in `apps/api/src/`) | What's in it |
|---|---|
| `holds/holds.queries.ts` | hold, confirm, cancel, expire |
| `waitlist/waitlist.queries.ts` | join, leave, offers |
| `events/events.queries.ts` | event and seat map |
| `common/idempotency.queries.ts` | saved responses |
| `me.queries.ts` | active hold and bookings |

- **Parameters:** nearly every query has a comment saying what `$1`, `$2` and so on are.
- **No behaviour change:** a script confirmed that all 33 queries kept the same text when they moved. After a rebuild, all 38 tests pass.
- **Still inline:** transaction commands (`BEGIN`, `COMMIT`, `SAVEPOINT`), the health check's `SELECT 1`, and the migration and seed code that runs at startup.

It's a separate commit on `build/seat-booking`, and I added a line about it to the README.

For the interview, start with `lockSeatsInOrder`, `lockOwnHold` and `takeOverdueHold`. Those three locks prevent double booking and decide who wins between confirm and expiry.

Before you push, I still need your choice on the commit email: keep the university one, or send me a GitHub no-reply address.

Want me to merge `build/seat-booking` into `main` in your local repo?

---

## Omar

dont use university one, https://github.com/OmarAlbader/seat-booking-service-Shlenpower-.git here is the repo

### Claude

I'll use your GitHub no-reply address, which GitHub still links to your profile. First I'll look up its exact form, check that the repo is empty, and scan the history for anything private.

<details><summary>Tool: Bash: Look up the no-reply address, check the remote repo and scan history for private data</summary>

```
U=https://github.com/OmarAlbader/seat-booking-service-Shlenpower-.git
curl -s -m 15 https://api.github.com/users/OmarAlbader | grep -E '"(login|id)"' &
curl -s -m 15 https://api.github.com/repos/OmarAlbader/seat-booking-service-Shlenpower- | grep -E '"(private|size|default_branch|message)"' &
wait; echo '-- remote refs:'; GIT_TERMINAL_PROMPT=0 timeout 30 git ls-remote "$U"; echo "exit $?"
echo '-- identities:'; git log --all --format='%an <%ae> | %cn <%ce>' | sort | uniq -c
echo '-- private text in history:'; git log --all -p | grep -E '^\+' | grep -inE '<redacted>|gmail\.com|<redacted>|C:[\\/]Users|F:[\\/]Users|BEGIN .*PRIVATE|ghp_|AKIA' | head
git status --short; git remote -v
```

</details>

<details><summary>Result</summary>

```
"login": "OmarAlbader",
  "id": 97667847,
  "message": "Not Found",
-- remote refs:
exit 0
-- identities:
     11 OmarAlbader <<email>> | OmarAlbader <<email>>
-- private text in history:
?? Shlenpower_Group_Seat_Booking_Task.md.html
```

</details>

<details><summary>Tool: Bash: Rewrite commit emails, verify content, fast-forward main and push it</summary>

```
set -e
E=<email>
git config user.email "$E"   # this repository only
before=$(git rev-parse build/seat-booking^{tree}); old=$(git log --format='%s|%ad|%T' build/seat-booking | md5sum)
FILTER_BRANCH_SQUELCH_WARNING=1 git filter-branch -f --env-filter "export GIT_AUTHOR_EMAIL=$E GIT_COMMITTER_EMAIL=$E" -- main build/seat-booking 2>&1 | tail -2
[ "$before" = "$(git rev-parse build/seat-booking^{tree})" ] && [ "$old" = "$(git log --format='%s|%ad|%T' build/seat-booking | md5sum)" ] && echo "same files, messages and dates in every commit"
git checkout -q main && git merge --ff-only -q build/seat-booking
git log main build/seat-booking --format='%an <%ae> | %cn <%ce>' | sort | uniq -c
git remote add origin https://github.com/OmarAlbader/seat-booking-service-Shlenpower-.git
GIT_TERMINAL_PROMPT=0 timeout 60 git push -u origin main 2>&1 | tail -4
git fetch -q origin; echo "local $(git rev-parse --short main)  remote $(git rev-parse --short origin/main)"; git ls-remote origin; git log --oneline origin/main; git status --short
```

</details>

<details><summary>Result</summary>

```
Ref 'refs/heads/main' was rewritten
Ref 'refs/heads/build/seat-booking' was rewritten
same files, messages and dates in every commit
     11 OmarAlbader <<email>> | OmarAlbader <<email>>
branch 'main' set up to track 'origin/main'.
To https://github.com/OmarAlbader/seat-booking-service-Shlenpower-.git
 * [new branch]      main -> main
local 8018f7c  remote 8018f7c
8018f7c55576f4047286f5e47c2441480d30084d	HEAD
8018f7c55576f4047286f5e47c2441480d30084d	refs/heads/main
8018f7c Move SQL into one queries file per feature
7d42527 Add README and DESIGN
7cf8543 Add load script
38aab15 Add the booking page in English and Arabic
0a94d71 Add shared rate limit and idempotent retries, with T4 and T5
e98e74e Offer released seats to the waitlist, with T3 crash tests
7f47e51 Fix a T2 companion test that picked up another test's hold
f674745 Hold, confirm, cancel and expire seats, with T1 and T2
6eb8e54 Add migrations and seed for the event and its 500 seats
bb13fbd Add project skeleton with two APIs, two workers, proxy and page
099da7a Add seat booking design
?? Shlenpower_Group_Seat_Booking_Task.md.html
```

</details>

### Claude

Your code is on GitHub: `main` has all 11 commits, and none of them show your university email. They use your GitHub no-reply address, so they still link to your profile. The files, messages and dates didn't change, only the email. I also merged the work into `main`, since that's the branch reviewers see first.

The address is set for this project only, so your other repos still use the university email. The old commits remain in a local backup on your computer and were not pushed.

**Before you submit**
1. **Make the repo public:** it's private right now, so reviewers can't open it. On GitHub, go to Settings → General → Danger Zone → Change visibility.
2. **Add the AI session:** run `/export` and check the file before publishing it. This conversation includes your university email and Windows paths with your name, so replace those first. Once it's in the project folder, I can check it and push it.
3. **Read "Where the AI was wrong" in the README:** make sure you agree with it, and add anything you noticed yourself.
4. **Submit the form:** you need the repo link, the session link and the output of `npm run load`.

**Repo name:** it ends in a stray hyphen (`seat-booking-service-Shlenpower-`) and includes the company name. I'd rename it to `seat-booking-service` under Settings → General before you share the link. GitHub redirects the old address, so nothing breaks.
