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
