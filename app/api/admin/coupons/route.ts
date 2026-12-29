import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { coupons, users } from '@/lib/schema';
import { eq, and, or, like, lt, gte, isNull, isNotNull, desc } from 'drizzle-orm';
import { auth } from '@/lib/auth';

async function checkAdmin() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const [u] = await db.select({ role: users.role }).from(users).where(eq(users.id, session.user.id)).limit(1);
  return u?.role === 'admin' ? session : null;
}

export async function GET(req: Request) {
  try {
    const session = await checkAdmin();
    if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search')?.trim().toUpperCase() ?? '';
    const status = searchParams.get('status') ?? 'all';
    const now = new Date().toISOString();

    const conditions: ReturnType<typeof eq>[] = [];

    if (status === 'active') {
      conditions.push(
        and(
          eq(coupons.isActive, true),
          or(isNull(coupons.validUntil), gte(coupons.validUntil, now))
        ) as ReturnType<typeof eq>
      );
    } else if (status === 'expired') {
      conditions.push(
        and(
          isNotNull(coupons.validUntil),
          lt(coupons.validUntil, now)
        ) as ReturnType<typeof eq>
      );
    } else if (status === 'disabled') {
      conditions.push(eq(coupons.isActive, false) as ReturnType<typeof eq>);
    }

    if (search) {
      conditions.push(like(coupons.code, `%${search}%`) as ReturnType<typeof eq>);
    }

    const whereClause = conditions.length > 0
      ? conditions.length === 1 ? conditions[0] : and(...conditions)
      : undefined;

    const data = await db
      .select()
      .from(coupons)
      .where(whereClause)
      .orderBy(desc(coupons.id));

    return NextResponse.json(data);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await checkAdmin();
    if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json();

    const code = String(body.code ?? '').trim().toUpperCase();
    if (!code) return NextResponse.json({ error: 'Coupon code is required' }, { status: 400 });

    const discountType = body.discountType;
    if (!['percent', 'flat'].includes(discountType)) {
      return NextResponse.json({ error: 'Discount type must be "percent" or "flat"' }, { status: 400 });
    }

    const discountValue = parseFloat(body.discountValue);
    if (isNaN(discountValue) || discountValue <= 0) {
      return NextResponse.json({ error: 'Discount value must be a positive number' }, { status: 400 });
    }
    if (discountType === 'percent' && discountValue > 100) {
      return NextResponse.json({ error: 'Percent discount cannot exceed 100' }, { status: 400 });
    }

    const minOrderValue = body.minOrderValue !== '' && body.minOrderValue != null
      ? parseFloat(body.minOrderValue) : null;
    if (minOrderValue !== null && (isNaN(minOrderValue) || minOrderValue < 0)) {
      return NextResponse.json({ error: 'Minimum order value must be non-negative' }, { status: 400 });
    }

    const maxDiscount = body.maxDiscount !== '' && body.maxDiscount != null
      ? parseFloat(body.maxDiscount) : null;
    if (maxDiscount !== null && (isNaN(maxDiscount) || maxDiscount <= 0)) {
      return NextResponse.json({ error: 'Max discount must be positive' }, { status: 400 });
    }

    const maxUses = body.maxUses !== '' && body.maxUses != null
      ? parseInt(body.maxUses, 10) : null;
    if (maxUses !== null && (isNaN(maxUses) || maxUses <= 0)) {
      return NextResponse.json({ error: 'Max uses must be a positive integer' }, { status: 400 });
    }

    const validFrom: string | null = body.validFrom ? String(body.validFrom) : null;
    const validUntil: string | null = body.validUntil ? String(body.validUntil) : null;
    if (validFrom && validUntil && validFrom >= validUntil) {
      return NextResponse.json({ error: 'End date must be after start date' }, { status: 400 });
    }

    const [existing] = await db
      .select({ id: coupons.id })
      .from(coupons)
      .where(eq(coupons.code, code))
      .limit(1);
    if (existing) return NextResponse.json({ error: 'Coupon code already exists' }, { status: 409 });

    const id = crypto.randomUUID();
    await db.insert(coupons).values({
      id,
      code,
      discountType,
      discountValue,
      minOrderValue,
      maxDiscount,
      maxUses,
      usedCount: 0,
      isActive: body.isActive ?? true,
      validFrom,
      validUntil,
    });

    return NextResponse.json({ id }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
