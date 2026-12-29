import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { services } from '@/lib/schema';
import { eq, and, asc } from 'drizzle-orm';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get('category');
    const conditions = [eq(services.isActive, true)];
    if (categoryId) conditions.push(eq(services.categoryId, categoryId));
    const data = await db
      .select()
      .from(services)
      .where(and(...conditions))
      .orderBy(asc(services.sortOrder));
    // Parse JSON array fields
    const parsed = data.map(s => ({
      ...s,
      tags: s.tags ? JSON.parse(s.tags) : [],
    }));
    return NextResponse.json(parsed);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
