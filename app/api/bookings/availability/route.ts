import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getBlockedSlots, getCapableAvailableStylistIds } from '@/lib/availability';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const stylistId = searchParams.get('stylistId');
  const serviceIdsParam = searchParams.get('serviceIds');
  const date = searchParams.get('date');
  const duration = Math.max(30, parseInt(searchParams.get('duration') ?? '30', 10));

  if (!date) {
    return NextResponse.json({ error: 'date is required' }, { status: 400 });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: 'Invalid date format' }, { status: 400 });
  }

  const isAnyAvailable = !stylistId || stylistId === 'any';
  if (isAnyAvailable && !serviceIdsParam) {
    return NextResponse.json({ error: 'stylistId or serviceIds is required' }, { status: 400 });
  }

  try {
    // "Any available stylist": a slot is only blocked once every stylist who
    // can perform all requested services is booked elsewhere at that time.
    // Explicit stylist: reduces to checking that one stylist's own bookings.
    const stylistIds = isAnyAvailable
      ? await getCapableAvailableStylistIds(db, serviceIdsParam!.split(',').map((s) => s.trim()).filter(Boolean))
      : [stylistId!];

    // An empty capable-stylist list means nobody on staff can perform this
    // combination of services at all — a distinct, permanent condition from
    // "every capable stylist happens to be busy right now". Reporting it as
    // ordinary blocked slots would make the whole day look booked out when
    // the real issue is the service combination itself.
    if (isAnyAvailable && stylistIds.length === 0) {
      return NextResponse.json({ status: 'no_eligible_stylist', blocked: [] });
    }

    const blocked = await getBlockedSlots(db, stylistIds, date, duration);
    return NextResponse.json({ status: 'ok', blocked });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
