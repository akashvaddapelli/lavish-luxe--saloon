import { Novu } from '@novu/api';
import { sendEmail } from './mailer';

const novu = new Novu({
  secretKey: process.env.NOVU_SECRET_KEY ?? '',
});

export async function sendNotification({
  title,
  message,
  targetEmail,
  workflowId = 'admin-notification',
  allowPush = true,
}: {
  title: string;
  message: string;
  targetEmail: string;
  workflowId?: string;
  // Novu is the only channel capable of push delivery. When the recipient has opted
  // out of push, callers pass false to skip Novu and deliver via plain email instead.
  allowPush?: boolean;
}): Promise<{ success: true; provider: 'novu' | 'nodemailer' }> {
  if (allowPush) {
    try {
      const response = await novu.trigger({
        workflowId,
        to: {
          subscriberId: targetEmail,
          email: targetEmail,
        },
        payload: { title, message },
      });

      const { acknowledged, status, error } = response.result;
      if (!acknowledged || status !== 'processed') {
        const detail = error?.join(', ') || status;
        throw new Error(`Novu trigger was not acknowledged as processed: ${detail}`);
      }

      console.log('[Notification] Novu trigger acknowledged for:', targetEmail, 'workflow:', workflowId);
      return { success: true, provider: 'novu' };
    } catch (err) {
      console.error('[Notification] Novu failed, falling back to Nodemailer:', err);
    }
  }

  await sendEmail(targetEmail, title, `<p>${message}</p>`);
  console.log('[Notification] sent via Nodemailer to:', targetEmail);
  return { success: true, provider: 'nodemailer' };
}
