import { createClient, type RedisClientType } from "redis";

declare global {
  // eslint-disable-next-line no-var
  var redis: RedisClientType | undefined;
}

function getRedisUrl() {
  const url = process.env.REDIS_URL;
  if (!url) throw new Error("REDIS_URL is not set");
  return url;
}

export const redis: RedisClientType =
  globalThis.redis ??
  createClient({
    url: getRedisUrl(),
  });

if (process.env.NODE_ENV !== "production") globalThis.redis = redis;

let connectPromise: Promise<RedisClientType> | null = null;
export async function ensureRedisConnected() {
  if (redis.isOpen) return;
  if (!connectPromise) connectPromise = redis.connect();
  await connectPromise;
}

export class RedisCache {
  async acquireLock(key: string, ttlSeconds: number): Promise<boolean> {
    await ensureRedisConnected();
    const result = await redis.set(key, "1", { NX: true, EX: ttlSeconds });
    return result === "OK";
  }

  async releaseLock(key: string): Promise<void> {
    await ensureRedisConnected();
    await redis.del(key);
  }

  async getCachedSlots(doctorId: string, date: string): Promise<string[] | null> {
    await ensureRedisConnected();
    const key = `doctor:${doctorId}:slots:${date}`;
    const raw = await redis.get(key);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as string[]) : null;
    } catch {
      return null;
    }
  }

  async setCachedSlots(doctorId: string, date: string, slots: string[]): Promise<void> {
    await ensureRedisConnected();
    const key = `doctor:${doctorId}:slots:${date}`;
    await redis.set(key, JSON.stringify(slots), { EX: 60 * 5 });
  }

  async invalidateSlotsCache(doctorId: string, date: string): Promise<void> {
    await ensureRedisConnected();
    const key = `doctor:${doctorId}:slots:${date}`;
    await redis.del(key);
  }

  async incrementRateLimit(phoneNumber: string): Promise<number> {
    await ensureRedisConnected();
    const key = `rate:phone:${phoneNumber}`;
    const value = await redis.incr(key);
    if (value === 1) {
      await redis.expire(key, 60 * 60);
    }
    return value;
  }

  async getRateLimitCount(phoneNumber: string): Promise<number> {
    await ensureRedisConnected();
    const key = `rate:phone:${phoneNumber}`;
    const value = await redis.get(key);
    return value ? Number(value) : 0;
  }
}

export function slotLockKey(params: { doctorId: string; date: string; time: string }) {
  return `doctor:${params.doctorId}:slot:${params.date}:${params.time}:lock`;
}

