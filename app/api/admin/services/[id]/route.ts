import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { bookingServices, bookings, services, users } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import { auth } from '@/lib/auth';

async function checkAdmin() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const [u] = await db.select({ role: users.role }).from(users).where(eq(users.id, session.user.id)).limit(1);
  return u?.role === 'admin' ? session : null;
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await checkAdmin();
    if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const { id } = await params;
    const body = await req.json();
    const updates: Record<string, unknown> = {};
    if (body.name !== undefined) updates.name = body.name;
    if (body.price !== undefined) updates.price = body.price;
    if (body.description !== undefined) updates.description = body.description;
    if (body.categoryId !== undefined) updates.categoryId = body.categoryId;
    if (body.durationMinutes !== undefined) updates.durationMinutes = body.durationMinutes;
    if (body.imageUrl !== undefined) updates.imageUrl = body.imageUrl;
    if (body.isActive !== undefined) updates.isActive = body.isActive;
    if (body.isPopular !== undefined) updates.isPopular = body.isPopular;
    await db.update(services).set(updates).where(eq(services.id, id));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await checkAdmin();
    if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const { id } = await params;
    const [directBooking] = await db.select({ id: bookings.id }).from(bookings).where(eq(bookings.serviceId, id)).limit(1);
    const [packageBooking] = await db.select({ id: bookingServices.id }).from(bookingServices).where(eq(bookingServices.serviceId, id)).limit(1);
    if (directBooking || packageBooking) {
      return NextResponse.json(
        { error: 'Cannot delete a service with existing bookings. Deactivate it instead.' },
        { status: 409 }
      );
    }
    await db.delete(services).where(eq(services.id, id));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
