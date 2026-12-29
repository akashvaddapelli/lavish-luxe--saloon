import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { newsletterSubscribers } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
    }

    const existing = await db.select().from(newsletterSubscribers).where(eq(newsletterSubscribers.email, email)).get();
    if (existing) return NextResponse.json({ message: 'Already subscribed' });

    await db.insert(newsletterSubscribers).values({ id: crypto.randomUUID(), email });
    return NextResponse.json({ message: 'Subscribed successfully' });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
