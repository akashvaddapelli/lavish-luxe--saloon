import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { loyaltyTransactions } from '@/lib/schema';
import { eq, desc } from 'drizzle-orm';
import { auth } from '@/lib/auth';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const data = await db
      .select()
      .from(loyaltyTransactions)
      .where(eq(loyaltyTransactions.userId, session.user.id))
      .orderBy(desc(loyaltyTransactions.createdAt))
      .limit(20);
    return NextResponse.json(data);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
