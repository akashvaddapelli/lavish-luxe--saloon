import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { db } from '../lib/db';
import { users } from '../lib/schema';

// One-time/dev utility: resets the password of the existing admin user
// (does NOT create, delete, or touch any other user/booking/session).
// Gated the same way scripts/seed.ts is, so it can't run against
// production by accident.
async function main() {
  if (process.env.ALLOW_DEV_SEED !== 'true') {
    console.error('Refusing to run: set ALLOW_DEV_SEED=true (local/dev only) to enable.');
    process.exit(1);
  }

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@luxe.in';
  const newPassword = process.env.ADMIN_PASSWORD;

  if (!newPassword) {
    console.error('ADMIN_PASSWORD is not set. Add it to .env.local and re-run.');
    process.exit(1);
  }

  const [existing] = await db.select().from(users).where(eq(users.email, adminEmail)).limit(1);
  if (!existing) {
    console.error(`No user found with email ${adminEmail}. This script only updates an existing admin user.`);
    process.exit(1);
  }
  if (existing.role !== 'admin') {
    console.error(`User ${adminEmail} has role "${existing.role}", not "admin". Refusing to modify.`);
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await db.update(users).set({ password: passwordHash }).where(eq(users.email, adminEmail));

  console.log(`Password updated for admin user: ${adminEmail}`);
}

main().catch(e => { console.error(e); process.exit(1); });
