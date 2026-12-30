# Event Seat Booking Service

Hold, confirm and waitlist seats for one event, and stay correct when many people want the same seat. The reasoning is in [DESIGN.md](DESIGN.md). The AI coding session is in [AI_SESSION.md](AI_SESSION.md).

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

The SQL is in one file per feature, such as `holds/holds.queries.ts`. Each query has a descriptive name and a comment that explains its parameters.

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
