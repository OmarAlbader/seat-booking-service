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
