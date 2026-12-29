import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { coupons } from '@/lib/schema';
import { eq, and } from 'drizzle-orm';
import { checkRateLimit, getClientIp, rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rateLimit = checkRateLimit(`coupon:${ip}`, RATE_LIMITS.coupon.limit, RATE_LIMITS.coupon.windowMs);
  if (!rateLimit.allowed) return rateLimitResponse(rateLimit);

  try {
    const { code, amount } = await req.json();
    const normalizedCode = typeof code === 'string' ? code.trim().toUpperCase() : '';
    const orderAmount = Number(amount);
    if (!normalizedCode) {
      return NextResponse.json({ error: 'Coupon code is required' }, { status: 400 });
    }
    if (!Number.isFinite(orderAmount) || orderAmount < 0) {
      return NextResponse.json({ error: 'Invalid order amount' }, { status: 400 });
    }

    const [coupon] = await db
      .select()
      .from(coupons)
      .where(and(eq(coupons.code, normalizedCode), eq(coupons.isActive, true)))
      .limit(1);
    if (!coupon) return NextResponse.json({ error: 'Invalid or expired coupon' }, { status: 400 });

    const now = new Date().toISOString();
    if (coupon.validUntil && now > coupon.validUntil) {
      return NextResponse.json({ error: 'Coupon has expired' }, { status: 400 });
    }
    if (coupon.validFrom && now < coupon.validFrom) {
      return NextResponse.json({ error: 'Coupon is not yet active' }, { status: 400 });
    }
    if (coupon.maxUses && coupon.usedCount && coupon.usedCount >= coupon.maxUses) {
      return NextResponse.json({ error: 'Coupon usage limit reached' }, { status: 400 });
    }
    if (coupon.minOrderValue && orderAmount < coupon.minOrderValue) {
      return NextResponse.json({ error: `Minimum order ₹${coupon.minOrderValue} required` }, { status: 400 });
    }

    let discount =
      coupon.discountType === 'percent'
        ? Math.round((orderAmount * coupon.discountValue) / 100)
        : coupon.discountValue;
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
    discount = Math.min(orderAmount, discount);

    return NextResponse.json({ discount, coupon });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
