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
