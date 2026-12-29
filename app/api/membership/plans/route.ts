import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { membershipPlans } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    const plans = await db.select().from(membershipPlans).where(eq(membershipPlans.isActive, true));
    return NextResponse.json(plans.map(p => ({
      ...p,
      benefits: (() => { try { return JSON.parse(p.benefits ?? '[]'); } catch { return []; } })(),
    })));
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
