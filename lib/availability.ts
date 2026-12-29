// Shared slot-availability math used by both the read-only availability
// endpoint (app/api/bookings/availability/route.ts) and the booking-creation
// transaction (app/api/bookings/route.ts) so "what the customer sees" and
// "what the server enforces" can never drift apart.
import { bookings, stylists, stylistServiceMap } from '@/lib/schema';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { OPEN_MINS, CLOSE_MINS, SLOT_STEP, timeToMinutes, minutesToTime } from './business-hours';

// Minimal shape both `db` and a Drizzle transaction (`tx`) satisfy.
type Queryable = {
  select: typeof import('@/lib/db').db.select;
};

// Stylists who can perform every requested service and are currently marked
// available. Mirrors the "any available stylist" matching in the booking
// creation route.
export async function getCapableAvailableStylistIds(
  db: Queryable,
  serviceIds: string[]
): Promise<string[]> {
  if (!serviceIds.length) return [];

  const mapRows = await db
    .select({ stylistId: stylistServiceMap.stylistId, serviceId: stylistServiceMap.serviceId })
    .from(stylistServiceMap)
    .where(inArray(stylistServiceMap.serviceId, serviceIds));

  const servicesByStylist = new Map<string, Set<string>>();
  for (const row of mapRows) {
    const set = servicesByStylist.get(row.stylistId) ?? new Set<string>();
    set.add(row.serviceId);
    servicesByStylist.set(row.stylistId, set);
  }
  const capableStylistIds = [...servicesByStylist.entries()]
    .filter(([, svcSet]) => svcSet.size === serviceIds.length)
    .map(([sid]) => sid);

  if (!capableStylistIds.length) return [];

  const rows = await db
    .select({ id: stylists.id })
    .from(stylists)
    .where(and(inArray(stylists.id, capableStylistIds), eq(stylists.isAvailable, true)));

  return rows.map((r) => r.id);
}

// A display slot is blocked when placing a `duration`-minute booking there
// would overlap an existing booking for every stylist in `stylistIds` — i.e.
// there is no one left who could take it. With a single stylist in the list
// this reduces to "is this stylist busy at this time".
export async function getBlockedSlots(
  db: Queryable,
  stylistIds: string[],
  date: string,
  duration: number
): Promise<string[]> {
  const allSlots: string[] = [];
  for (let m = OPEN_MINS; m + duration <= CLOSE_MINS; m += SLOT_STEP) allSlots.push(minutesToTime(m));

  if (!stylistIds.length) return allSlots;

  const rows = await db
    .select({ stylistId: bookings.stylistId, bookingTime: bookings.bookingTime, durationMinutes: bookings.durationMinutes })
    .from(bookings)
    .where(and(
      inArray(bookings.stylistId, stylistIds),
      eq(bookings.bookingDate, date),
      sql`${bookings.status} != 'cancelled'`
    ));

  const blocked: string[] = [];
  for (const slot of allSlots) {
    const slotMins = timeToMinutes(slot);
    const slotEnd = slotMins + duration;
    const busyStylistIds = new Set<string>();
    for (const row of rows) {
      if (!row.stylistId) continue;
      const existStart = timeToMinutes(row.bookingTime);
      const existEnd = existStart + (row.durationMinutes ?? 60);
      if (slotMins < existEnd && existStart < slotEnd) {
        busyStylistIds.add(row.stylistId);
      }
    }
    if (stylistIds.every((id) => busyStylistIds.has(id))) {
      blocked.push(slot);
    }
  }
  return blocked;
}
