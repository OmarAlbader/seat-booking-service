/** $1 user id, $2 key */
export const findRecentReply = `
  SELECT request_hash AS "requestHash", status_code AS status, body FROM idempotency_keys
  WHERE user_id = $1 AND key = $2 AND created_at > now() - interval '24 hours'`;

/** $1 user id, $2 key, $3 request hash. Changes no row if the key was used in the last 24 hours. */
export const claimKey = `
  INSERT INTO idempotency_keys AS k (user_id, key, request_hash, created_at) VALUES ($1, $2, $3, now())
  ON CONFLICT (user_id, key) DO UPDATE SET request_hash = excluded.request_hash, created_at = excluded.created_at
  WHERE k.created_at <= now() - interval '24 hours'`;

/** $1 user id, $2 key */
export const findReply = `
  SELECT request_hash AS "requestHash", status_code AS status, body FROM idempotency_keys
  WHERE user_id = $1 AND key = $2`;

/** $1 user id, $2 key, $3 status code, $4 body */
export const saveReply = `UPDATE idempotency_keys SET status_code = $3, body = $4 WHERE user_id = $1 AND key = $2`;

export const deleteOldKeys = `DELETE FROM idempotency_keys WHERE created_at <= now() - interval '24 hours'`;
