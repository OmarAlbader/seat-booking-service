import { config } from './common/config.js';
import { migrate, seed } from './migrate.js';

await migrate(config.databaseUrl);
await seed(config.databaseUrl);
console.log('Database is ready');
