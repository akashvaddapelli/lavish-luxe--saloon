import { NextRequest, NextResponse } from 'next/server';
import { handlers } from '@/lib/auth';
import { checkRateLimit, getClientIp, RATE_LIMITS } from '@/lib/rate-limit';

export const { GET } = handlers;

// Rate-limit only the credentials sign-in callback (brute-force login protection).
// Other NextAuth POST endpoints (signout, session, csrf, OAuth callbacks) pass through
// untouched, and `authorize()` itself (lib/auth.ts) is not modified.
export async function POST(req: NextRequest) {
  const { pathname } = new URL(req.url);

  if (pathname.endsWith('/api/auth/callback/credentials')) {
    const ip = getClientIp(req);
    const rateLimit = checkRateLimit(`login:${ip}`, RATE_LIMITS.login.limit, RATE_LIMITS.login.windowMs);

    if (!rateLimit.allowed) {
      const retryAfterSeconds = Math.max(0, Math.ceil((rateLimit.resetAt - Date.now()) / 1000));
      // `url` is included so next-auth/react's `signIn({ redirect: false })` client
      // (which unconditionally does `new URL(data.url)`) doesn't throw on this response.
      const redirectUrl = new URL('/auth', req.url);
      redirectUrl.searchParams.set('error', 'RateLimited');
      return NextResponse.json(
        {
          error: 'Too many login attempts. Please try again later.',
          code: 'RateLimited',
          retryAfter: retryAfterSeconds,
          url: redirectUrl.toString(),
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(retryAfterSeconds),
            'X-RateLimit-Limit': String(rateLimit.limit),
            'X-RateLimit-Remaining': String(rateLimit.remaining),
            'X-RateLimit-Reset': String(Math.ceil(rateLimit.resetAt / 1000)),
          },
        }
      );
    }
  }

  return handlers.POST(req);
}
