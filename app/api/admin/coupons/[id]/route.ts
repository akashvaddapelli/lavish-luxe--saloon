import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { coupons, users } from '@/lib/schema';
import { eq, ne, and } from 'drizzle-orm';
import { auth } from '@/lib/auth';

async function checkAdmin() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const [u] = await db.select({ role: users.role }).from(users).where(eq(users.id, session.user.id)).limit(1);
  return u?.role === 'admin' ? session : null;
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await checkAdmin();
    if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const { id } = await params;
    const body = await req.json();
    const updates: Record<string, unknown> = {};

    if (body.isActive !== undefined) {
      updates.isActive = body.isActive;
    }

    if (body.code !== undefined) {
      const code = String(body.code).trim().toUpperCase();
      if (!code) return NextResponse.json({ error: 'Coupon code is required' }, { status: 400 });
      const [conflict] = await db
        .select({ id: coupons.id })
        .from(coupons)
        .where(and(eq(coupons.code, code), ne(coupons.id, id)))
        .limit(1);
      if (conflict) return NextResponse.json({ error: 'Coupon code already exists' }, { status: 409 });
      updates.code = code;
    }

    if (body.discountType !== undefined) {
      if (!['percent', 'flat'].includes(body.discountType)) {
        return NextResponse.json({ error: 'Discount type must be "percent" or "flat"' }, { status: 400 });
      }
      updates.discountType = body.discountType;
    }

    if (body.discountValue !== undefined) {
      const dv = parseFloat(body.discountValue);
      if (isNaN(dv) || dv <= 0) {
        return NextResponse.json({ error: 'Discount value must be a positive number' }, { status: 400 });
      }
      const type = body.discountType ?? (
        await db.select({ discountType: coupons.discountType }).from(coupons).where(eq(coupons.id, id)).limit(1)
      )[0]?.discountType;
      if (type === 'percent' && dv > 100) {
        return NextResponse.json({ error: 'Percent discount cannot exceed 100' }, { status: 400 });
      }
      updates.discountValue = dv;
    }

    if (body.minOrderValue !== undefined) {
      const mov = body.minOrderValue === '' || body.minOrderValue == null
        ? null : parseFloat(body.minOrderValue);
      if (mov !== null && (isNaN(mov) || mov < 0)) {
        return NextResponse.json({ error: 'Minimum order value must be non-negative' }, { status: 400 });
      }
      updates.minOrderValue = mov;
    }

    if (body.maxDiscount !== undefined) {
      const md = body.maxDiscount === '' || body.maxDiscount == null
        ? null : parseFloat(body.maxDiscount);
      if (md !== null && (isNaN(md) || md <= 0)) {
        return NextResponse.json({ error: 'Max discount must be positive' }, { status: 400 });
      }
      updates.maxDiscount = md;
    }

    if (body.maxUses !== undefined) {
      const mu = body.maxUses === '' || body.maxUses == null
        ? null : parseInt(body.maxUses, 10);
      if (mu !== null && (isNaN(mu) || mu <= 0)) {
        return NextResponse.json({ error: 'Max uses must be a positive integer' }, { status: 400 });
      }
      updates.maxUses = mu;
    }

    if (body.validFrom !== undefined) updates.validFrom = body.validFrom || null;
    if (body.validUntil !== undefined) updates.validUntil = body.validUntil || null;

    const newFrom = (updates.validFrom as string | null | undefined) ?? undefined;
    const newUntil = (updates.validUntil as string | null | undefined) ?? undefined;
    if (newFrom && newUntil && newFrom >= newUntil) {
      return NextResponse.json({ error: 'End date must be after start date' }, { status: 400 });
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
    }

    await db.update(coupons).set(updates).where(eq(coupons.id, id));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await checkAdmin();
    if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const { id } = await params;
    const [coupon] = await db
      .select({ usedCount: coupons.usedCount })
      .from(coupons)
      .where(eq(coupons.id, id))
      .limit(1);

    if (!coupon) return NextResponse.json({ error: 'Coupon not found' }, { status: 404 });
    if ((coupon.usedCount ?? 0) > 0) {
      return NextResponse.json(
        { error: 'Cannot delete a coupon that has been used. Deactivate it instead.' },
        { status: 409 }
      );
    }

    await db.delete(coupons).where(eq(coupons.id, id));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
