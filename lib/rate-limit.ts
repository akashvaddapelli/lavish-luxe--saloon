import { NextResponse } from 'next/server';

// In-memory, per-process fixed-window rate limiter.
// Suitable for this app's single-instance `next start` deployment (SQLite/libsql,
// no Redis in the stack). Does NOT synchronize across multiple server instances/processes
// - see README note in the audit for scaling to a distributed deployment.

interface Bucket {
  count: number;
  resetAt: number;
}

// Survive Next.js dev-mode HMR module re-evaluation by stashing the map on globalThis,
// the same pattern used for singleton DB/Prisma clients.
const globalForRateLimit = globalThis as unknown as { __rateLimitBuckets?: Map<string, Bucket> };
const buckets = globalForRateLimit.__rateLimitBuckets ?? new Map<string, Bucket>();
globalForRateLimit.__rateLimitBuckets = buckets;

const CLEANUP_INTERVAL_MS = 10 * 60 * 1000;
let lastCleanup = Date.now();

// Lazily sweep expired buckets on access instead of a background timer, so the
// limiter has no side effects at import time (safe for edge/serverless bundling).
function cleanupExpired(now: number) {
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

/**
 * Fixed-window counter: `limit` requests per `windowMs` per key.
 * The window resets `windowMs` after the first request in that window (not wall-clock aligned).
 */
export function checkRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  cleanupExpired(now);

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    buckets.set(key, { count: 1, resetAt });
    return { allowed: true, limit, remaining: limit - 1, resetAt };
  }

  if (existing.count >= limit) {
    return { allowed: false, limit, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return { allowed: true, limit, remaining: limit - existing.count, resetAt: existing.resetAt };
}

export const RATE_LIMITS = {
  login: { limit: 5, windowMs: 15 * 60 * 1000 },
  register: { limit: 5, windowMs: 60 * 60 * 1000 },
  booking: { limit: 10, windowMs: 60 * 60 * 1000 },
  coupon: { limit: 10, windowMs: 15 * 60 * 1000 },
} as const;

/**
 * Best-effort client IP extraction for a self-hosted Node server behind a reverse proxy.
 * Trusts `x-forwarded-for` / `x-real-ip`; falls back to a shared bucket if absent.
 * These headers are attacker-controlled unless a trusted proxy overwrites them -
 * see audit limitations.
 */
export function getClientIp(req: Request): string {
  const forwardedFor = req.headers.get('x-forwarded-for');
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }
  const realIp = req.headers.get('x-real-ip');
  if (realIp) return realIp.trim();
  return 'unknown';
}

export function rateLimitResponse(result: RateLimitResult) {
  const retryAfterSeconds = Math.max(0, Math.ceil((result.resetAt - Date.now()) / 1000));
  return NextResponse.json(
    {
      error: 'Too many requests. Please try again later.',
      retryAfter: retryAfterSeconds,
    },
    {
      status: 429,
      headers: {
        'Retry-After': String(retryAfterSeconds),
        'X-RateLimit-Limit': String(result.limit),
        'X-RateLimit-Remaining': String(result.remaining),
        'X-RateLimit-Reset': String(Math.ceil(result.resetAt / 1000)),
      },
    }
  );
}
