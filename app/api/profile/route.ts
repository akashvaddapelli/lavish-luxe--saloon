import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { users } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { z } from 'zod';

const normalizeEmptyToNull = (val: unknown) => {
  if (typeof val !== 'string') return val;
  const trimmed = val.trim();
  return trimmed === '' ? null : trimmed;
};

const profileUpdateSchema = z.object({
  name: z.preprocess(
    (val) => (typeof val === 'string' ? val.trim() : val),
    z
      .string({ invalid_type_error: 'Name must be a string' })
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name must be at most 100 characters')
  ).optional(),
  phone: z.preprocess(
    normalizeEmptyToNull,
    z.union(
      [
        z
          .string()
          .max(20, 'Phone number is too long')
          .regex(/^[+]?[\d\s\-().]+$/, 'Please enter a valid phone number')
          .refine((val) => {
            const digits = val.replace(/\D/g, '');
            return digits.length >= 7 && digits.length <= 15;
          }, 'Please enter a valid phone number'),
        z.null(),
      ],
      { invalid_type_error: 'Phone must be a string or null' }
    )
  ).optional(),
  birthday: z.preprocess(
    normalizeEmptyToNull,
    z.union([z.string(), z.null()], { invalid_type_error: 'Birthday must be a string or null' })
  ).optional(),
  notificationEmail: z.boolean({ invalid_type_error: 'notificationEmail must be a boolean' }).optional(),
  notificationSms: z.boolean({ invalid_type_error: 'notificationSms must be a boolean' }).optional(),
  notificationPush: z.boolean({ invalid_type_error: 'notificationPush must be a boolean' }).optional(),
});

const profileSelect = {
  id: users.id,
  name: users.name,
  email: users.email,
  phone: users.phone,
  birthday: users.birthday,
  loyaltyPoints: users.loyaltyPoints,
  membershipTier: users.membershipTier,
  membershipExpiry: users.membershipExpiry,
  totalSpent: users.totalSpent,
  notificationEmail: users.notificationEmail,
  notificationSms: users.notificationSms,
  notificationPush: users.notificationPush,
  referralCode: users.referralCode,
  role: users.role,
  createdAt: users.createdAt,
};

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const [user] = await db
      .select(profileSelect)
      .from(users)
      .where(eq(users.id, session.user.id))
      .limit(1);
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    return NextResponse.json(user);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 });
    }

    const updates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(parsed.data)) {
      if (value !== undefined) updates[key] = value;
    }
    if (!Object.keys(updates).length) {
      return NextResponse.json({ error: 'Nothing to update' }, { status: 400 });
    }
    await db.update(users).set(updates).where(eq(users.id, session.user.id));
    const [user] = await db
      .select(profileSelect)
      .from(users)
      .where(eq(users.id, session.user.id))
      .limit(1);
    return NextResponse.json(user);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
