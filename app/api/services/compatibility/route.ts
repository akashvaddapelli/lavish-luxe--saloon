import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { services } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import { getCapableAvailableStylistIds } from '@/lib/availability';

// Tells the Services step which remaining services can still be added to the
// current selection (i.e. at least one stylist can perform the whole set),
// and — when the current selection is already impossible — which selected
// services conflict with each other. Built entirely on top of
// getCapableAvailableStylistIds so "what the client disables" and "what the
// server would reject" can never drift apart.
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const selectedParam = searchParams.get('selected');
    const selectedIds = [...new Set(selectedParam ? selectedParam.split(',').map((id) => id.trim()).filter(Boolean) : [])];

    const allServices = await db.select({ id: services.id }).from(services).where(eq(services.isActive, true));
    const allIds = allServices.map((s) => s.id);

    if (!selectedIds.length) {
      return NextResponse.json({ compatibleServiceIds: allIds, conflictingPairs: [] });
    }

    const compatibleServiceIds: string[] = [];
    for (const id of allIds) {
      if (selectedIds.includes(id)) { compatibleServiceIds.push(id); continue; }
      const capable = await getCapableAvailableStylistIds(db, [...selectedIds, id]);
      if (capable.length > 0) compatibleServiceIds.push(id);
    }

    let conflictingPairs: [string, string][] = [];
    if (selectedIds.length > 1) {
      const fullyCapable = await getCapableAvailableStylistIds(db, selectedIds);
      if (fullyCapable.length === 0) {
        for (let i = 0; i < selectedIds.length; i++) {
          for (let j = i + 1; j < selectedIds.length; j++) {
            const pairCapable = await getCapableAvailableStylistIds(db, [selectedIds[i], selectedIds[j]]);
            if (pairCapable.length === 0) conflictingPairs.push([selectedIds[i], selectedIds[j]]);
          }
        }
      }
    }

    return NextResponse.json({ compatibleServiceIds, conflictingPairs });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
