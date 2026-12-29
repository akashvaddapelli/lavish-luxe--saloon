import { after, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { bookings, bookingServices, services, stylists, stylistServiceMap, users, notificationLogs, coupons } from '@/lib/schema';
import { eq, desc, inArray, sql, and } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { sendNotification } from '@/lib/novu';
import { format } from 'date-fns';
import {
  isValidDateFormat,
  isValidTimeFormat,
  getSalonNow,
  timeToMinutes,
  OPEN_MINS,
  CLOSE_MINS,
} from '@/lib/business-hours';
import { checkRateLimit, getClientIp, rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { escapeHtml } from '@/lib/html';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const data = await db
      .select({
        id: bookings.id,
        bookingRef: bookings.bookingRef,
        bookingDate: bookings.bookingDate,
        bookingTime: bookings.bookingTime,
        amount: bookings.amount,
        status: bookings.status,
        paymentStatus: bookings.paymentStatus,
        customerName: bookings.customerName,
        durationMinutes: bookings.durationMinutes,
        serviceId: bookings.serviceId,
        stylistId: bookings.stylistId,
        serviceName: sql<string>`COALESCE((SELECT group_concat(s.name, ', ') FROM booking_services bs JOIN services s ON s.id = bs.service_id WHERE bs.booking_id = ${bookings.id}), ${services.name})`,
        createdAt: bookings.createdAt,
      })
      .from(bookings)
      .leftJoin(services, eq(bookings.serviceId, services.id))
      .where(eq(bookings.userId, session.user.id))
      .orderBy(desc(bookings.createdAt))
      .limit(20);
    return NextResponse.json(data);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rateLimit = checkRateLimit(`booking:${ip}`, RATE_LIMITS.booking.limit, RATE_LIMITS.booking.windowMs);
  if (!rateLimit.allowed) return rateLimitResponse(rateLimit);

  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Authentication required. Please log in to complete your booking.' }, { status: 401 });
    }
    const body = await req.json();
    const id = crypto.randomUUID();
    const bookingRef = `LUX-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    // Support clients sending either `service_ids` (array, multi-service) or the
    // legacy single `service_id`.
    const rawServiceIds: unknown[] = Array.isArray(body.service_ids) && body.service_ids.length
      ? body.service_ids
      : (body.service_id ? [body.service_id] : []);
    const filteredServiceIds = rawServiceIds
      .filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
      .map((id) => id.trim());
    const serviceIds = [...new Set(filteredServiceIds)];
    const couponCode = typeof body.coupon_code === 'string' && body.coupon_code.trim()
      ? body.coupon_code.trim().toUpperCase()
      : null;

    if (!serviceIds.length) {
      throw new Error('NO_SERVICES');
    }
    if (filteredServiceIds.length !== serviceIds.length) {
      throw new Error('DUPLICATE_SERVICE');
    }

    if (!isValidDateFormat(body.booking_date)) {
      throw new Error('INVALID_DATE_FORMAT');
    }
    if (!isValidTimeFormat(body.booking_time)) {
      throw new Error('INVALID_TIME_FORMAT');
    }

    const bookingDate: string = body.booking_date;
    const bookingTime: string = body.booking_time;
    const bookingStartMins = timeToMinutes(bookingTime);
    const salonNow = getSalonNow();

    if (bookingDate < salonNow.date) {
      throw new Error('PAST_DATE');
    }
    if (bookingDate === salonNow.date && bookingStartMins < salonNow.minutes) {
      throw new Error('PAST_TIME');
    }
    if (bookingStartMins < OPEN_MINS || bookingStartMins >= CLOSE_MINS) {
      throw new Error('OUTSIDE_BUSINESS_HOURS');
    }

    let rawStylistId: string | null = null;
    if (body.stylist_id != null) {
      if (typeof body.stylist_id !== 'string' || !body.stylist_id.trim()) {
        throw new Error('INVALID_STYLIST');
      }
      rawStylistId = body.stylist_id.trim();
    }

    let serviceNames = 'N/A';
    let subtotal = 0;
    let durationMinutes = 0;
    let discountAmount = 0;
    let finalAmount = 0;
    let stylistId: string | null = null;
    const bookingUserId: string = session.user.id;

    await db.transaction(async (tx) => {
      // A JWT session can outlive the user row it points to (e.g. the account was
      // deleted or the dev DB was reseeded after the cookie was issued). Bookings
      // now require an authenticated account, so reject rather than silently
      // falling back to a guest booking.
      const [existingUser] = await tx
        .select({ id: users.id })
        .from(users)
        .where(eq(users.id, bookingUserId))
        .limit(1);
      if (!existingUser) {
        throw new Error('SESSION_USER_NOT_FOUND');
      }

      const svcRows = await tx
        .select({ id: services.id, name: services.name, price: services.price, durationMinutes: services.durationMinutes })
        .from(services)
        .where(and(inArray(services.id, serviceIds), eq(services.isActive, true)));

      if (svcRows.length !== serviceIds.length) {
        throw new Error('INVALID_SERVICE');
      }

      const serviceById = new Map(svcRows.map((s) => [s.id, s]));
      const orderedServices = serviceIds.map((sid) => {
        const service = serviceById.get(sid);
        if (!service) throw new Error('INVALID_SERVICE');
        return service;
      });

      subtotal = orderedServices.reduce((sum, service) => sum + (service?.price ?? 0), 0);
      durationMinutes = orderedServices.reduce((sum, service) => sum + (service?.durationMinutes ?? 0), 0);
      serviceNames = orderedServices.map((service) => service?.name).filter(Boolean).join(', ') || 'N/A';

      if (bookingStartMins + durationMinutes > CLOSE_MINS) {
        throw new Error('OUTSIDE_BUSINESS_HOURS');
      }

      if (rawStylistId) {
        const [stylist] = await tx
          .select({ id: stylists.id, isAvailable: stylists.isAvailable })
          .from(stylists)
          .where(eq(stylists.id, rawStylistId))
          .limit(1);

        if (!stylist || !stylist.isAvailable) {
          throw new Error('INVALID_STYLIST');
        }
        const capabilityRows = await tx
          .select({ serviceId: stylistServiceMap.serviceId })
          .from(stylistServiceMap)
          .where(and(eq(stylistServiceMap.stylistId, rawStylistId), inArray(stylistServiceMap.serviceId, serviceIds)));

        if (new Set(capabilityRows.map((row) => row.serviceId)).size !== serviceIds.length) {
          throw new Error('STYLIST_SERVICE_MISMATCH');
        }
        stylistId = rawStylistId;
      } else {
        // "Any Available Stylist": pick a specific, currently-free stylist who can
        // perform every requested service, rather than leaving stylistId null.
        // Bookings with a null stylistId are invisible to both the app-level
        // conflict check above (guarded by `if (stylistId)`) and the DB's
        // bookings_stylist_slot_unique index (SQL treats each NULL as distinct),
        // so leaving it null let unlimited "any available" bookings stack on one
        // slot. Assigning a real stylist here restores both protections.
        const mapRows = await tx
          .select({ stylistId: stylistServiceMap.stylistId, serviceId: stylistServiceMap.serviceId })
          .from(stylistServiceMap)
          .where(inArray(stylistServiceMap.serviceId, serviceIds));

        const servicesByStylist = new Map<string, Set<string>>();
        for (const row of mapRows) {
          const set = servicesByStylist.get(row.stylistId) ?? new Set<string>();
          set.add(row.serviceId);
          servicesByStylist.set(row.stylistId, set);
        }
        // A stylist can only take this booking if they cover ALL requested
        // services (one stylist handles the whole appointment), not just any one.
        const capableStylistIds = [...servicesByStylist.entries()]
          .filter(([, svcSet]) => svcSet.size === serviceIds.length)
          .map(([sid]) => sid);

        // No stylist on staff covers every requested service at all — a
        // combination problem, distinct from all capable stylists being busy
        // at this particular time (handled below as SLOT_CONFLICT).
        if (!capableStylistIds.length) {
          throw new Error('NO_ELIGIBLE_STYLIST');
        }

        const candidates = await tx
          .select({ id: stylists.id, sortOrder: stylists.sortOrder })
          .from(stylists)
          .where(and(inArray(stylists.id, capableStylistIds), eq(stylists.isAvailable, true)));
        candidates.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.id.localeCompare(b.id));

        if (!candidates.length) {
          throw new Error('SLOT_CONFLICT');
        }

        const newStartMins = bookingStartMins;
        const newEndMins = newStartMins + durationMinutes;

        const busyRows = await tx
          .select({ stylistId: bookings.stylistId })
          .from(bookings)
          .where(and(
            inArray(bookings.stylistId, candidates.map((c) => c.id)),
            eq(bookings.bookingDate, bookingDate),
            sql`${bookings.status} != 'cancelled'`,
            sql`(CAST(substr(${bookings.bookingTime}, 1, 2) AS INTEGER) * 60 + CAST(substr(${bookings.bookingTime}, 4, 2) AS INTEGER)) < ${newEndMins}`,
            sql`${newStartMins} < (CAST(substr(${bookings.bookingTime}, 1, 2) AS INTEGER) * 60 + CAST(substr(${bookings.bookingTime}, 4, 2) AS INTEGER) + COALESCE(${bookings.durationMinutes}, 60))`
          ));

        const busyStylistIds = new Set(busyRows.map((r) => r.stylistId));
        const free = candidates.find((c) => !busyStylistIds.has(c.id));

        if (!free) {
          throw new Error('SLOT_CONFLICT');
        }

        stylistId = free.id;
      }

      if (stylistId) {
        // Convert new booking time to minutes for interval overlap check.
        // Overlap: newStart < existEnd  AND  existStart < newEnd
        const newStartMins = bookingStartMins;
        const newEndMins = newStartMins + durationMinutes;

        const [conflict] = await tx
          .select({ id: bookings.id })
          .from(bookings)
          .where(and(
            eq(bookings.stylistId, stylistId),
            eq(bookings.bookingDate, bookingDate),
            sql`${bookings.status} != 'cancelled'`,
            // existing booking starts before new booking ends
            sql`(CAST(substr(${bookings.bookingTime}, 1, 2) AS INTEGER) * 60 + CAST(substr(${bookings.bookingTime}, 4, 2) AS INTEGER)) < ${newEndMins}`,
            // new booking starts before existing booking ends
            sql`${newStartMins} < (CAST(substr(${bookings.bookingTime}, 1, 2) AS INTEGER) * 60 + CAST(substr(${bookings.bookingTime}, 4, 2) AS INTEGER) + COALESCE(${bookings.durationMinutes}, 60))`
          ))
          .limit(1);

        if (conflict) {
          throw new Error('SLOT_CONFLICT');
        }
      }

      if (couponCode) {
        const now = new Date().toISOString();
        const [coupon] = await tx
          .select()
          .from(coupons)
          .where(eq(coupons.code, couponCode))
          .limit(1);

        if (!coupon) {
          throw new Error('INVALID_COUPON');
        }
        if (!coupon.isActive) {
          throw new Error('INACTIVE_COUPON');
        }
        if (coupon.validFrom && now < coupon.validFrom) {
          throw new Error('COUPON_NOT_ACTIVE');
        }
        if (coupon.validUntil && now > coupon.validUntil) {
          throw new Error('EXPIRED_COUPON');
        }
        if (coupon.minOrderValue && subtotal < coupon.minOrderValue) {
          throw new Error('COUPON_MIN_ORDER');
        }

        const reservedCoupons = await tx
          .update(coupons)
          .set({ usedCount: sql`coalesce(${coupons.usedCount}, 0) + 1` })
          .where(sql`
            ${coupons.code} = ${couponCode}
            and ${coupons.isActive} = 1
            and (${coupons.validFrom} is null or ${coupons.validFrom} <= ${now})
            and (${coupons.validUntil} is null or ${coupons.validUntil} >= ${now})
            and (${coupons.maxUses} is null or coalesce(${coupons.usedCount}, 0) < ${coupons.maxUses})
          `)
          .returning({ id: coupons.id });

        if (reservedCoupons.length !== 1) {
          if (coupon.maxUses && (coupon.usedCount ?? 0) >= coupon.maxUses) {
            throw new Error('COUPON_LIMIT_REACHED');
          }
          throw new Error('INVALID_COUPON');
        }

        const calculatedDiscount =
          coupon.discountType === 'percent'
            ? Math.round((subtotal * coupon.discountValue) / 100)
            : coupon.discountValue;
        discountAmount = Math.min(
          subtotal,
          coupon.maxDiscount ? Math.min(calculatedDiscount, coupon.maxDiscount) : calculatedDiscount
        );
      }

      finalAmount = Math.max(0, subtotal - discountAmount);

      await tx.insert(bookings).values({
        id,
        bookingRef,
        userId: bookingUserId,
        serviceId: serviceIds[0] ?? null,
        stylistId,
        bookingDate,
        bookingTime,
        durationMinutes,
        amount: finalAmount,
        discountAmount: discountAmount || null,
        couponCode,
        customerName: body.customer_name,
        customerPhone: body.customer_phone,
        customerEmail: body.customer_email ?? null,
        specialRequests: body.special_requests ?? null,
        status: 'confirmed',
        paymentStatus: 'pay_at_salon',
      });

      await tx.insert(bookingServices).values(
        orderedServices.map((service) => ({
          id: crypto.randomUUID(),
          bookingId: id,
          serviceId: service.id,
          price: service.price,
          durationMinutes: service.durationMinutes,
        }))
      );
    });

    after(async () => {
      const results = await Promise.allSettled([
        notifyAdminOfNewBooking({
          id,
          bookingRef,
          customerName: body.customer_name,
          customerEmail: body.customer_email,
          customerPhone: body.customer_phone,
          serviceNames,
          bookingDate: body.booking_date,
          bookingTime: body.booking_time,
        }),
        notifyCustomerOfBooking({
          id,
          bookingRef,
          userId: bookingUserId,
          customerName: body.customer_name,
          customerEmail: body.customer_email,
          serviceNames,
          bookingDate: body.booking_date,
          bookingTime: body.booking_time,
        }),
      ]);

      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          const recipient = index === 0 ? 'admin' : 'customer';
          console.error(`[booking] ${recipient} notification error:`, result.reason);
        }
      });
    });

    return NextResponse.json({ id, bookingRef });
  } catch (e) {
    const isSlotConflict =
      e instanceof Error &&
      (e.message === 'SLOT_CONFLICT' || /UNIQUE constraint failed: bookings/i.test(e.message));

    if (isSlotConflict) {
      return NextResponse.json({ error: 'Selected time slot is no longer available' }, { status: 409 });
    }

    if (e instanceof Error && e.message === 'SESSION_USER_NOT_FOUND') {
      return NextResponse.json({ error: 'Your session is no longer valid. Please log in again.' }, { status: 401 });
    }

    if (e instanceof Error && e.message === 'NO_ELIGIBLE_STYLIST') {
      return NextResponse.json(
        { error: 'No single stylist is available to perform the selected combination of services. Please choose compatible services or create separate bookings.' },
        { status: 422 }
      );
    }

    if (e instanceof Error) {
      const validationErrors: Record<string, string> = {
        INVALID_COUPON: 'Invalid or expired coupon',
        INACTIVE_COUPON: 'Invalid or expired coupon',
        COUPON_NOT_ACTIVE: 'Coupon is not yet active',
        EXPIRED_COUPON: 'Coupon has expired',
        COUPON_LIMIT_REACHED: 'Coupon usage limit reached',
        COUPON_MIN_ORDER: 'Minimum order value not met for this coupon',
        NO_SERVICES: 'Please select at least one service',
        INVALID_SERVICE: 'One or more selected services are unavailable',
        DUPLICATE_SERVICE: 'Duplicate services are not allowed in a single booking',
        INVALID_DATE_FORMAT: 'Invalid booking date. Expected format YYYY-MM-DD',
        PAST_DATE: 'Booking date cannot be in the past',
        INVALID_TIME_FORMAT: 'Invalid booking time. Expected format HH:mm',
        PAST_TIME: 'Selected time has already passed',
        OUTSIDE_BUSINESS_HOURS: 'Selected time is outside salon business hours',
        INVALID_STYLIST: 'Selected stylist is unavailable',
        STYLIST_SERVICE_MISMATCH: 'Selected stylist cannot perform one or more selected services',
      };

      if (validationErrors[e.message]) {
        return NextResponse.json({ error: validationErrors[e.message] }, { status: 400 });
      }
    }

    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Guest bookings (no linked user account) have no saved preferences to enforce,
// so they keep the pre-existing behavior of sending via Novu (with push) then falling
// back to email.
const GUEST_NOTIFICATION_PREFS = { notificationEmail: true, notificationSms: false, notificationPush: true };

async function getUserNotificationPrefs(userId: string | null) {
  if (!userId) return GUEST_NOTIFICATION_PREFS;
  const [user] = await db
    .select({
      notificationEmail: users.notificationEmail,
      notificationSms: users.notificationSms,
      notificationPush: users.notificationPush,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!user) return GUEST_NOTIFICATION_PREFS;
  return {
    notificationEmail: user.notificationEmail ?? true,
    notificationSms: user.notificationSms ?? false,
    notificationPush: user.notificationPush ?? false,
  };
}

async function logSkippedNotification({
  targetEmail,
  title,
  message,
  channel,
  reason,
}: {
  targetEmail: string;
  title: string;
  message: string;
  channel: string;
  reason: string;
}) {
  await db.insert(notificationLogs).values({
    id: crypto.randomUUID(),
    targetEmail,
    title,
    message,
    provider: 'nodemailer',
    status: 'skipped',
    channel,
    errorMessage: reason,
    createdAt: new Date().toISOString(),
  });
}

async function notifyCustomerOfBooking(booking: {
  id: string;
  bookingRef: string;
  userId: string | null;
  customerName: string;
  customerEmail?: string;
  serviceNames?: string;
  bookingDate: string;
  bookingTime: string;
}) {
  if (!booking.customerEmail) {
    console.warn('[booking] no customer email found, skipping confirmation email');
    return;
  }

  const prefs = await getUserNotificationPrefs(booking.userId);
  const serviceName = booking.serviceNames || 'N/A';

  const formattedDate = format(new Date(booking.bookingDate), 'EEEE, MMMM d, yyyy');
  const formattedTime = booking.bookingTime;

  const title = 'Booking Confirmed';
  const message = [
    `Hi ${escapeHtml(booking.customerName ?? 'Customer')},`,
    '',
    'Your appointment has been successfully booked.',
    '',
    `<strong>Service:</strong> ${escapeHtml(serviceName)}`,
    `<strong>Date:</strong> ${formattedDate}`,
    `<strong>Time:</strong> ${formattedTime}`,
    `<strong>Reference:</strong> ${booking.bookingRef}`,
    '',
    'We look forward to serving you.',
    '',
    'Thank you,',
    'Lumiere Salon',
  ].join('<br>');

  // SMS has no provider wired up yet; always record a skipped placeholder so the
  // preference is visible in the log without pretending to send anything.
  await logSkippedNotification({
    targetEmail: booking.customerEmail,
    title,
    message,
    channel: 'sms',
    reason: prefs.notificationSms ? 'SMS provider not configured' : 'Disabled by user preference',
  });

  if (!prefs.notificationEmail) {
    console.log('[booking] customer email notification skipped (preference disabled):', booking.customerEmail);
    await logSkippedNotification({
      targetEmail: booking.customerEmail,
      title,
      message,
      channel: 'email',
      reason: 'Disabled by user preference',
    });
    return;
  }

  if (!prefs.notificationPush) {
    await logSkippedNotification({
      targetEmail: booking.customerEmail,
      title,
      message,
      channel: 'push',
      reason: 'Disabled by user preference',
    });
  }

  const notificationId = crypto.randomUUID();

  try {
    const result = await sendNotification({
      title,
      message,
      targetEmail: booking.customerEmail,
      allowPush: prefs.notificationPush,
    });
    await db.insert(notificationLogs).values({
      id: notificationId,
      targetEmail: booking.customerEmail,
      title,
      message,
      provider: result.provider,
      status: 'sent',
      channel: 'email',
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error('[booking] customer notification failed:', errMsg);
    await db.insert(notificationLogs).values({
      id: notificationId,
      targetEmail: booking.customerEmail,
      title,
      message,
      provider: 'nodemailer',
      status: 'failed',
      channel: 'email',
      errorMessage: errMsg,
      createdAt: new Date().toISOString(),
    });
  }
}

async function notifyAdminOfNewBooking(booking: {
  id: string;
  bookingRef: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  serviceNames?: string;
  bookingDate: string;
  bookingTime: string;
}) {
  let adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    const [admin] = await db
      .select({ email: users.email })
      .from(users)
      .where(eq(users.role, 'admin'))
      .limit(1);
    adminEmail = admin?.email ?? undefined;
  }
  if (!adminEmail) {
    console.warn('[booking] no admin email found, skipping notification');
    return;
  }

  const serviceName = booking.serviceNames || 'N/A';

  const title = 'New Appointment Booked';
  const message = [
    'A new appointment has been booked.',
    '',
    `<strong>Customer:</strong> ${escapeHtml(booking.customerName ?? 'N/A')}`,
    `<strong>Email:</strong> ${escapeHtml(booking.customerEmail ?? 'N/A')}`,
    `<strong>Phone:</strong> ${escapeHtml(booking.customerPhone ?? 'N/A')}`,
    `<strong>Service:</strong> ${escapeHtml(serviceName)}`,
    `<strong>Date:</strong> ${booking.bookingDate}`,
    `<strong>Time:</strong> ${booking.bookingTime}`,
    `<strong>Booking ID:</strong> ${booking.bookingRef}`,
  ].join('<br>');

  const notificationId = crypto.randomUUID();

  try {
    const result = await sendNotification({ title, message, targetEmail: adminEmail });
    await db.insert(notificationLogs).values({
      id: notificationId,
      targetEmail: adminEmail,
      title,
      message,
      provider: result.provider,
      status: 'sent',
      channel: 'email',
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error('[booking] admin notification failed:', errMsg);
    await db.insert(notificationLogs).values({
      id: notificationId,
      targetEmail: adminEmail,
      title,
      message,
      provider: 'nodemailer',
      status: 'failed',
      channel: 'email',
      errorMessage: errMsg,
      createdAt: new Date().toISOString(),
    });
  }
}
