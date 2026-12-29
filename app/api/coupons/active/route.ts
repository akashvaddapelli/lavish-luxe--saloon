import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { coupons } from '@/lib/schema';
import { and, eq, or, isNull, gte, lte } from 'drizzle-orm';
import { checkRateLimit, getClientIp, rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

function describeOffer(coupon: {
  discountType: string;
  discountValue: number;
  minOrderValue: number | null;
  maxDiscount: number | null;
}): string {
  const amountOff =
    coupon.discountType === 'percent' ? `${coupon.discountValue}% OFF` : `₹${coupon.discountValue} OFF`;
  const minOrder = coupon.minOrderValue ? ` on orders above ₹${coupon.minOrderValue.toLocaleString('en-IN')}` : '';
  const cap = coupon.discountType === 'percent' && coupon.maxDiscount ? ` (up to ₹${coupon.maxDiscount.toLocaleString('en-IN')})` : '';
  return `${amountOff}${minOrder}${cap}`;
}

// Same eligibility rules as POST /api/coupons/validate (isActive, validFrom/validUntil window,
// maxUses vs usedCount) applied as a listing filter instead of a single-code lookup.
export async function GET(req: Request) {
  const ip = getClientIp(req);
  const rateLimit = checkRateLimit(`coupons-active:${ip}`, RATE_LIMITS.coupon.limit, RATE_LIMITS.coupon.windowMs);
  if (!rateLimit.allowed) return rateLimitResponse(rateLimit);

  try {
    const now = new Date().toISOString();

    const rows = await db
      .select({
        code: coupons.code,
        discountType: coupons.discountType,
        discountValue: coupons.discountValue,
        minOrderValue: coupons.minOrderValue,
        maxDiscount: coupons.maxDiscount,
        maxUses: coupons.maxUses,
        usedCount: coupons.usedCount,
        validUntil: coupons.validUntil,
      })
      .from(coupons)
      .where(
        and(
          eq(coupons.isActive, true),
          or(isNull(coupons.validFrom), lte(coupons.validFrom, now)),
          or(isNull(coupons.validUntil), gte(coupons.validUntil, now))
        )
      );

    const offers = rows
      .filter(c => !c.maxUses || (c.usedCount ?? 0) < c.maxUses)
      .map(c => ({
        code: c.code,
        discountType: c.discountType,
        discountValue: c.discountValue,
        minOrderValue: c.minOrderValue,
        maxDiscount: c.maxDiscount,
        validUntil: c.validUntil,
        description: describeOffer(c),
      }));

    return NextResponse.json(offers);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
