import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { bookings, users } from '@/lib/schema';
import { eq, gte, and, ne, desc } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import dayjs from 'dayjs';

async function checkAdmin() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const [u] = await db.select({ role: users.role }).from(users).where(eq(users.id, session.user.id)).limit(1);
  return u?.role === 'admin' ? session : null;
}

export async function GET() {
  try {
    const session = await checkAdmin();
    if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const today = dayjs().format('YYYY-MM-DD');
    const monthStart = dayjs().startOf('month').format('YYYY-MM-DD');
    const weekAgo = dayjs().subtract(7, 'day').toISOString();

    const [todayBookings, monthBookings, recentBookings, newUserRows] = await Promise.all([
      db.select({ id: bookings.id }).from(bookings).where(eq(bookings.bookingDate, today)),
      db.select({ amount: bookings.amount, status: bookings.status }).from(bookings).where(gte(bookings.bookingDate, monthStart)),
      db.select({
        id: bookings.id,
        bookingRef: bookings.bookingRef,
        customerName: bookings.customerName,
        customerPhone: bookings.customerPhone,
        bookingDate: bookings.bookingDate,
        bookingTime: bookings.bookingTime,
        amount: bookings.amount,
        status: bookings.status,
      }).from(bookings).orderBy(desc(bookings.createdAt)).limit(10),
      db.select({ id: users.id }).from(users).where(gte(users.createdAt, weekAgo)),
    ]);

    const activeMonth = monthBookings.filter(b => b.status !== 'cancelled');
    const monthRevenue = activeMonth.reduce((s, b) => s + (b.amount ?? 0), 0);

    return NextResponse.json({
      todayCount: todayBookings.length,
      monthBookings: activeMonth.length,
      monthRevenue,
      newUsers: newUserRows.length,
      recentBookings,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
