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
