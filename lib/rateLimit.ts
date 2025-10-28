import LRU from 'lru-cache';

const points = Number(process.env.RATE_LIMIT_POINTS ?? 60);
const duration = Number(process.env.RATE_LIMIT_DURATION ?? 60);

const cache = new LRU<string, { tokens: number; resetAt: number }>({
  max: 10000
});

export function rateLimit(key: string, cost = 1) {
  const now = Date.now();
  const bucket = cache.get(key) ?? { tokens: points, resetAt: now + duration * 1000 };

  if (bucket.resetAt < now) {
    bucket.tokens = points;
    bucket.resetAt = now + duration * 1000;
  }

  if (bucket.tokens - cost < 0) {
    cache.set(key, bucket);
    return { success: false, resetIn: bucket.resetAt - now };
  }

  bucket.tokens -= cost;
  cache.set(key, bucket);
  return { success: true, remaining: bucket.tokens, resetIn: bucket.resetAt - now };
}
