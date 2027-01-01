// DEV in-memory rate limiter. The Postgres-backed limiter (rate_limits
// table in migrations/001_init.sql) replaces this after backend approval.

const buckets = new Map<string, { count: number; windowStart: number }>();

export function allow(
  key: string,
  limit: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now - bucket.windowStart >= windowMs) {
    buckets.set(key, { count: 1, windowStart: now });
    return true;
  }

  bucket.count += 1;
  return bucket.count <= limit;
}
