import { createTransport } from 'nodemailer';

function getTransporter() {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ?? '587';
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;

  if (!host || !user || !pass) {
    throw new Error(
      `Missing SMTP env vars: ${[!host && 'SMTP_HOST', !user && 'SMTP_USER', !pass && 'SMTP_PASSWORD'].filter(Boolean).join(', ')}`,
    );
  }

  return createTransport({
    host,
    port: Number(port),
    secure: false,
    auth: { user, pass },
  });
}

export async function sendEmail(to: string, subject: string, html: string) {
  const transporter = getTransporter();

  try {
    await transporter.verify();
  } catch {
    // Verification is non-blocking; sendMail reports any delivery failure.
  }

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to,
    subject,
    html,
  });
}
