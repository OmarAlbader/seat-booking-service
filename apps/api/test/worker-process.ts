/**
 * Runs the real worker loop in its own process, for the crash test.
 * With CRASH_AFTER_WRITE=n the process kills itself right after the n-th
 * database write, without any chance to clean up.
 */
import { Db } from '../src/common/db.js';
import { Idempotency } from '../src/common/idempotency.js';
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
new WorkerLoop(new ExpiryWorker(db), new WaitlistWorker(db), new Idempotency(db)).onApplicationBootstrap();
