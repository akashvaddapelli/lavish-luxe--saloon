import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { bookings, users, services, stylists } from "@/lib/schema";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";
import { auth } from "@/lib/auth";

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

async function checkAdmin() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const [u] = await db
    .select({ role: users.role })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);
  return u?.role === "admin" ? session : null;
}

export async function GET(req: Request) {
  try {
    const session = await checkAdmin();
    if (!session)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get("status");
    const dateFrom = searchParams.get("from");
    const dateTo = searchParams.get("to");

    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(
      MAX_LIMIT,
      Math.max(1, Number(searchParams.get("limit")) || DEFAULT_LIMIT),
    );
    const offset = (page - 1) * limit;

    const conditions = [];
    if (statusFilter && statusFilter !== "all")
      conditions.push(eq(bookings.status, statusFilter));
    if (dateFrom) conditions.push(gte(bookings.bookingDate, dateFrom));
    if (dateTo) conditions.push(lte(bookings.bookingDate, dateTo));
    const where = conditions.length ? and(...conditions) : undefined;

    const [data, [{ count }]] = await Promise.all([
      db
        .select({
          id: bookings.id,
          bookingRef: bookings.bookingRef,
          customerName: bookings.customerName,
          customerPhone: bookings.customerPhone,
          customerEmail: bookings.customerEmail,
          bookingDate: bookings.bookingDate,
          bookingTime: bookings.bookingTime,
          amount: bookings.amount,
          status: bookings.status,
          paymentStatus: bookings.paymentStatus,
          durationMinutes: bookings.durationMinutes,
          specialRequests: bookings.specialRequests,
          createdAt: bookings.createdAt,
          serviceName: sql<string>`COALESCE((SELECT group_concat(s.name, ', ') FROM booking_services bs JOIN services s ON s.id = bs.service_id WHERE bs.booking_id = ${bookings.id}), ${services.name})`,
          stylistName: stylists.name,
        })
        .from(bookings)
        .leftJoin(services, eq(bookings.serviceId, services.id))
        .leftJoin(stylists, eq(bookings.stylistId, stylists.id))
        .where(where)
        .orderBy(desc(bookings.createdAt))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)` })
        .from(bookings)
        .where(where),
    ]);

    return NextResponse.json({
      data,
      pagination: { page, limit, total: count, totalPages: Math.max(1, Math.ceil(count / limit)) },
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
