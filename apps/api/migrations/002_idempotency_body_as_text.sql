-- jsonb reorders object keys, so a repeated response would not be identical to the first.
ALTER TABLE idempotency_keys ALTER COLUMN body TYPE text;
