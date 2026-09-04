import { Redis } from 'ioredis';

const url = process.env.REDIS_URL ?? 'redis://127.0.0.1:6379';

export function createRedisConnection(): Redis {
  return new Redis(url, { maxRetriesPerRequest: null, lazyConnect: true });
}

export const redis = createRedisConnection();

export async function redisConnect(): Promise<void> {
  if (redis.status === 'wait' || redis.status === 'end') {
    await redis.connect();
  }
}

export async function tokenIsRevoked(jti: string): Promise<boolean> {
  try {
    const exists = await redis.get(`revoked:${jti}`);
    return exists !== null;
  } catch {
    return false;
  }
}

export async function revokeToken(jti: string, ttlSeconds: number): Promise<void> {
  try {
    await redis.set(`revoked:${jti}`, '1', 'EX', ttlSeconds);
  } catch {
    // best-effort; revocation is non-fatal
  }
}