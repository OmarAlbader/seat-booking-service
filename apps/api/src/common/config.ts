export const config = {
  databaseUrl: process.env.DATABASE_URL ?? 'postgres://app:app@localhost:5433/seats',
  redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6380',
  port: Number(process.env.PORT ?? 3001),
  instanceId: process.env.INSTANCE_ID ?? 'local',
  poolSize: Number(process.env.DB_POOL_SIZE ?? 20),
};
