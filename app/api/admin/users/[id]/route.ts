import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { users } from '@/lib/schema';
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
    const allowed: Record<string, unknown> = {};
    if (body.role && ['user', 'admin'].includes(body.role)) allowed.role = body.role;
    if (!Object.keys(allowed).length) return NextResponse.json({ error: 'Nothing to update' }, { status: 400 });
    if (id === session.user.id && body.role === 'user') {
      return NextResponse.json({ error: 'Cannot demote yourself' }, { status: 400 });
    }
    const [target] = await db.select({ id: users.id }).from(users).where(eq(users.id, id)).limit(1);
    if (!target) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    await db.update(users).set(allowed).where(eq(users.id, id));
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
