import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { users, notificationLogs } from '@/lib/schema';
import { eq, desc } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { sendNotification } from '@/lib/novu';
import { escapeHtml, escapeHtmlWithLineBreaks } from '@/lib/html';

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

    const logs = await db
      .select()
      .from(notificationLogs)
      .orderBy(desc(notificationLogs.createdAt))
      .limit(100);

    const formatted = logs.map((log) => ({
      id: log.id,
      type: log.channel,
      status: log.status,
      message: log.message,
      title: log.title,
      targetEmail: log.targetEmail,
      provider: log.provider,
      errorMessage: log.errorMessage,
      createdAt: log.createdAt,
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    console.error('[GET /api/admin/notifications]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

const SUPPORTED_CHANNELS = ['email'] as const;
type Channel = 'email' | 'push' | string;

export async function POST(req: Request) {
  try {
    const session = await checkAdmin();
    if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json();
    const targetEmail = typeof body.targetEmail === 'string' ? body.targetEmail.trim() : '';
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const channels: Channel[] = Array.isArray(body.channels) && body.channels.length > 0
      ? body.channels
      : ['email'];

    console.log('[POST /api/admin/notifications] payload:', { targetEmail, title, channels });

    if (!targetEmail || !title || !message) {
      return NextResponse.json({ error: 'Missing required fields: targetEmail, title, message' }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(targetEmail)) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }
    const safeTitle = escapeHtml(title);
    const safeMessage = escapeHtmlWithLineBreaks(message);

    const unsupported = channels.filter((c) => !SUPPORTED_CHANNELS.includes(c as typeof SUPPORTED_CHANNELS[number]));
    const activeChannels = channels.filter((c) => SUPPORTED_CHANNELS.includes(c as typeof SUPPORTED_CHANNELS[number]));

    if (unsupported.length > 0) {
      console.warn('[POST /api/admin/notifications] unsupported channels (will be skipped):', unsupported);
    }

    if (activeChannels.length === 0) {
      return NextResponse.json(
        {
          error: 'No supported channels requested',
          detail: `Requested: ${channels.join(', ')}. Supported: ${SUPPORTED_CHANNELS.join(', ')}. Push notifications are not yet implemented.`,
        },
        { status: 400 },
      );
    }

    const [target] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, targetEmail))
      .limit(1);

    if (!target) {
      console.log('[POST /api/admin/notifications] no registered user found for:', targetEmail, '— sending anyway');
    }

    const results: Record<string, string> = {};
    let provider: 'novu' | 'nodemailer' | undefined;
    const notificationId = crypto.randomUUID();

    async function saveLog(status: 'sent' | 'failed', prov?: 'novu' | 'nodemailer', errorMsg?: string) {
      try {
        await db.insert(notificationLogs).values({
          id: notificationId,
          targetEmail,
          title: safeTitle,
          message: safeMessage,
          provider: prov ?? 'nodemailer',
          status,
          channel: 'email',
          errorMessage: errorMsg,
          createdAt: new Date().toISOString(),
        });
      } catch (logErr) {
        console.error('[POST /api/admin/notifications] failed to save notification log:', logErr);
      }
    }

    if (activeChannels.includes('email')) {
      console.log('[POST /api/admin/notifications] sending notification to:', targetEmail);
      try {
        const notifResult = await sendNotification({ title: safeTitle, message: safeMessage, targetEmail });
        provider = notifResult.provider;
        results.email = `sent via ${provider}`;
        console.log('[POST /api/admin/notifications] notification sent via:', provider);
        await saveLog('sent', provider);
      } catch (sendErr) {
        const errMsg = sendErr instanceof Error ? sendErr.message : String(sendErr);
        await saveLog('failed', undefined, errMsg);
        throw sendErr;
      }
    }

    if (unsupported.length > 0) {
      for (const ch of unsupported) results[ch] = 'skipped (not implemented)';
    }

    return NextResponse.json({ success: true, provider, results });
  } catch (error) {
    console.error('[POST /api/admin/notifications] error:', error);
    const detail = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: 'Failed to send notification', detail }, { status: 500 });
  }
}
