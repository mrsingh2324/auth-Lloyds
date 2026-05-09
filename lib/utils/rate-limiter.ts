import { redis } from "@/lib/redis/client";

/**
 * Token bucket rate limiter backed by Redis.
 *
 * Each key gets `capacity` tokens. Tokens refill at `refillRate` per second.
 * Returns true if the request is allowed, false if rate-limited.
 */
export async function tokenBucket(
  key: string,
  capacity: number,
  refillRatePerSec: number,
  windowSec: number
): Promise<boolean> {
  const now = Date.now();
  const bucketKey = `ratelimit:${key}`;

  const raw = await redis.get(bucketKey);
  let tokens = capacity;
  let lastRefill = now;

  if (raw) {
    const parsed = JSON.parse(raw) as { tokens: number; lastRefill: number };
    const elapsed = (now - parsed.lastRefill) / 1000;
    tokens = Math.min(capacity, parsed.tokens + elapsed * refillRatePerSec);
    lastRefill = now;
  }

  if (tokens < 1) return false;

  await redis.setex(
    bucketKey,
    windowSec,
    JSON.stringify({ tokens: tokens - 1, lastRefill })
  );

  return true;
}

/**
 * Simple fixed-window rate limiter.
 * Returns true if allowed, false if over limit.
 */
export async function fixedWindow(
  key: string,
  limit: number,
  windowSec: number
): Promise<boolean> {
  const windowKey = `ratelimit:fw:${key}:${Math.floor(Date.now() / (windowSec * 1000))}`;
  const count = await redis.incr(windowKey);
  if (count === 1) await redis.expire(windowKey, windowSec);
  return count <= limit;
}
