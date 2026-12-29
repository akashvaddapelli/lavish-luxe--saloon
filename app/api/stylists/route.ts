import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { stylists } from '@/lib/schema';
import { eq, and, inArray, asc } from 'drizzle-orm';
import { getCapableAvailableStylistIds } from '@/lib/availability';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const servicesParam = searchParams.get('services');
    const serviceIds = [...new Set(servicesParam ? servicesParam.split(',').map((id) => id.trim()).filter(Boolean) : [])];

    let data;
    if (serviceIds.length > 0) {
      const ids = await getCapableAvailableStylistIds(db, serviceIds);
      data = ids.length > 0
        ? await db.select().from(stylists).where(and(eq(stylists.isAvailable, true), inArray(stylists.id, ids))).orderBy(asc(stylists.sortOrder))
        : [];
    } else {
      data = await db.select().from(stylists).where(eq(stylists.isAvailable, true)).orderBy(asc(stylists.sortOrder));
    }

    const parsed = data.map(s => ({
      ...s,
      specialities: s.specialities ? JSON.parse(s.specialities) : [],
      certifications: s.certifications ? JSON.parse(s.certifications) : [],
      portfolioImages: s.portfolioImages ? JSON.parse(s.portfolioImages) : [],
      languagesSpoken: s.languagesSpoken ? JSON.parse(s.languagesSpoken) : [],
    }));
    return NextResponse.json(parsed);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
