import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import { eq } from 'drizzle-orm';
import * as schema from '../lib/schema';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';

const client = createClient({
  url: process.env.TURSO_DATABASE_URL ?? 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN,
});
const db = drizzle(client, { schema });

async function main() {
  console.log('Seeding database...');

  // Categories
  const cats = [
    { id: 'cat-hair', name: 'Hair', slug: 'hair', icon: '💇', colorHex: '#B07A4F', sortOrder: 1 },
    { id: 'cat-skin', name: 'Skin & Face', slug: 'skin', icon: '✨', colorHex: '#C49A6C', sortOrder: 2 },
    { id: 'cat-nails', name: 'Nails', slug: 'nails', icon: '💅', colorHex: '#E2A27E', sortOrder: 3 },
    { id: 'cat-makeup', name: 'Makeup', slug: 'makeup', icon: '💄', colorHex: '#8B5E3C', sortOrder: 4 },
    { id: 'cat-mens', name: "Men's Grooming", slug: 'mens', icon: '🧔', colorHex: '#5C4033', sortOrder: 5 },
    { id: 'cat-bridal', name: 'Bridal', slug: 'bridal', icon: '👰', colorHex: '#C9A84C', sortOrder: 6 },
    { id: 'cat-spa', name: 'Spa & Wellness', slug: 'spa', icon: '🌿', colorHex: '#7B9E87', sortOrder: 7 },
  ];

  for (const c of cats) {
    await db.insert(schema.serviceCategories).values({ ...c, isActive: true }).onConflictDoNothing();
  }
  console.log('✓ Categories');

  // Services
  const services = [
    { id: 'svc-1', categoryId: 'cat-hair', name: 'Signature Haircut', slug: 'signature-haircut', description: 'Precision cut tailored to your face shape and style', price: 1200, durationMinutes: 45, isPopular: true, sortOrder: 1 },
    { id: 'svc-2', categoryId: 'cat-hair', name: 'Balayage Colour', slug: 'balayage-colour', description: 'Hand-painted highlights for a natural sun-kissed look', price: 4500, durationMinutes: 120, isPopular: true, sortOrder: 2 },
    { id: 'svc-3', categoryId: 'cat-hair', name: 'Keratin Treatment', slug: 'keratin-treatment', description: 'Smoothing treatment for frizz-free, shiny hair', price: 6000, durationMinutes: 180, sortOrder: 3 },
    { id: 'svc-4', categoryId: 'cat-skin', name: 'Luminous Facial', slug: 'luminous-facial', description: 'Deep cleansing and brightening facial for radiant skin', price: 2500, durationMinutes: 60, isPopular: true, sortOrder: 1 },
    { id: 'svc-5', categoryId: 'cat-skin', name: 'Hydra-Glow Treatment', slug: 'hydra-glow', description: 'Intensive hydration therapy for dry and dull skin', price: 3500, durationMinutes: 75, sortOrder: 2 },
    { id: 'svc-6', categoryId: 'cat-nails', name: 'Gel Manicure', slug: 'gel-manicure', description: 'Long-lasting gel polish with nail shaping and cuticle care', price: 1200, durationMinutes: 60, isPopular: true, sortOrder: 1 },
    { id: 'svc-7', categoryId: 'cat-nails', name: 'Luxury Pedicure', slug: 'luxury-pedicure', description: 'Full foot care with exfoliation, massage, and polish', price: 1800, durationMinutes: 75, sortOrder: 2 },
    { id: 'svc-8', categoryId: 'cat-makeup', name: 'Everyday Glam', slug: 'everyday-glam', description: 'Polished makeup look for daytime events', price: 2500, durationMinutes: 60, sortOrder: 1 },
    { id: 'svc-9', categoryId: 'cat-mens', name: "Gentleman's Haircut", slug: 'gentlemans-haircut', description: 'Classic or modern cut with hot towel finish', price: 800, durationMinutes: 40, isPopular: true, sortOrder: 1 },
    { id: 'svc-10', categoryId: 'cat-mens', name: 'Beard Sculpt & Style', slug: 'beard-sculpt', description: 'Precision beard trimming, shaping, and hot oil treatment', price: 1000, durationMinutes: 45, sortOrder: 2 },
    { id: 'svc-11', categoryId: 'cat-bridal', name: 'Bridal Makeup & Hair', slug: 'bridal-package', description: 'Complete bridal transformation with hair and makeup', price: 15000, durationMinutes: 240, isPopular: true, sortOrder: 1 },
    { id: 'svc-12', categoryId: 'cat-spa', name: 'Hot Stone Massage', slug: 'hot-stone-massage', description: 'Deep relaxation with heated volcanic stone therapy', price: 3500, durationMinutes: 90, isPopular: true, sortOrder: 1 },
  ];

  for (const s of services) {
    await db.insert(schema.services).values({ ...s, isActive: true, tags: '[]' }).onConflictDoNothing();
  }
  console.log('✓ Services');

  // Stylists
  const stylists = [
    { id: 'sty-1', name: 'Priya Sharma', role: 'Master Stylist', bio: 'With over 12 years of experience, Priya specialises in colour transformations and precision cuts.', avatarUrl: '/images/stylists/priya-sharma.png', rating: 4.9, totalReviews: 312, experienceYears: 12, specialities: JSON.stringify(['Balayage', 'Keratin', 'Precision Cuts']), isStylistOfMonth: true, sortOrder: 2 },
    { id: 'sty-2', name: 'Arjun Mehta', role: 'Senior Colorist', bio: 'Arjun is renowned for his expertise in vivid and fashion colours.', avatarUrl: '/images/stylists/arjun-mehta.png', rating: 4.8, totalReviews: 198, experienceYears: 8, specialities: JSON.stringify(['Vivid Colour', 'Highlights', 'Ombre']), sortOrder: 1 },
    { id: 'sty-3', name: 'Sunitha Rao', role: 'Skin Specialist', bio: 'Certified aesthetician specialising in advanced facials and skin rejuvenation.', avatarUrl: '/images/stylists/sunita-rao.png', rating: 4.9, totalReviews: 156, experienceYears: 10, specialities: JSON.stringify(['Advanced Facials', 'Anti-aging', 'Hydration']), sortOrder: 4 },
    { id: 'sty-4', name: 'Rahul Verma', role: "Men's Grooming Expert", bio: 'Classic barbering meets modern style — Rahul creates the perfect look for every man.', avatarUrl: '/images/stylists/rahul-verma.png', rating: 4.7, totalReviews: 203, experienceYears: 7, specialities: JSON.stringify(['Beard Sculpting', 'Classic Cuts', 'Hot Shave']), sortOrder: 3 },
  ];

  for (const s of stylists) {
    await db.insert(schema.stylists).values({ ...s, isAvailable: true, certifications: '[]', portfolioImages: '[]', languagesSpoken: '["English", "Hindi"]' }).onConflictDoNothing();
    // Backfill display fields on rows that already existed from a prior seed run.
    await db.update(schema.stylists).set({ name: s.name, avatarUrl: s.avatarUrl, sortOrder: s.sortOrder }).where(eq(schema.stylists.id, s.id));
  }
  console.log('✓ Stylists');

  // Stylist-service mappings
  const maps = [
    { stylistId: 'sty-1', serviceId: 'svc-1' }, { stylistId: 'sty-1', serviceId: 'svc-2' }, { stylistId: 'sty-1', serviceId: 'svc-3' },
    { stylistId: 'sty-2', serviceId: 'svc-2' }, { stylistId: 'sty-2', serviceId: 'svc-1' },
    { stylistId: 'sty-3', serviceId: 'svc-4' }, { stylistId: 'sty-3', serviceId: 'svc-5' },
    { stylistId: 'sty-4', serviceId: 'svc-9' }, { stylistId: 'sty-4', serviceId: 'svc-10' },
    // Previously-unmapped services — reuse the closest-fit existing stylist so every service has coverage.
    { stylistId: 'sty-3', serviceId: 'svc-6' }, { stylistId: 'sty-3', serviceId: 'svc-7' },
    { stylistId: 'sty-1', serviceId: 'svc-8' },
    { stylistId: 'sty-1', serviceId: 'svc-11' }, { stylistId: 'sty-3', serviceId: 'svc-11' },
    { stylistId: 'sty-3', serviceId: 'svc-12' },
  ];
  for (const m of maps) {
    await db.insert(schema.stylistServiceMap).values(m).onConflictDoNothing();
  }
  console.log('✓ Stylist-service map');

  // Coupons
  const coupons = [
    { id: 'coup-1', code: 'WELCOME20', discountType: 'percent', discountValue: 20, minOrderValue: 500, maxDiscount: 1000, maxUses: 1000, usedCount: 0, isActive: true },
    { id: 'coup-2', code: 'FLAT500', discountType: 'flat', discountValue: 500, minOrderValue: 2000, maxUses: 500, usedCount: 0, isActive: true },
    { id: 'coup-3', code: 'LUXE15', discountType: 'percent', discountValue: 15, minOrderValue: 1000, maxDiscount: 2000, maxUses: 200, usedCount: 0, isActive: true },
  ];
  for (const c of coupons) {
    await db.insert(schema.coupons).values(c).onConflictDoNothing();
  }
  console.log('✓ Coupons');

  // Membership plans
  const plans = [
    { id: 'plan-silver', name: 'Silver', slug: 'silver', tier: 'silver', priceMonthly: 999, priceAnnual: 9990, discountPct: 10, welcomePoints: 200, isActive: true, benefits: JSON.stringify(['10% off all services', '200 welcome points', 'Birthday bonus', 'Priority booking']) },
    { id: 'plan-gold', name: 'Gold', slug: 'gold', tier: 'gold', priceMonthly: 2499, priceAnnual: 24990, discountPct: 20, welcomePoints: 500, isActive: true, isPopular: true, benefits: JSON.stringify(['20% off all services', '500 welcome points', '1 free haircut/month', 'Exclusive events access', 'Priority booking', 'Birthday bonus']) },
    { id: 'plan-platinum', name: 'Platinum', slug: 'platinum', tier: 'platinum', priceMonthly: 4999, priceAnnual: 49990, discountPct: 30, welcomePoints: 1000, isActive: true, benefits: JSON.stringify(['30% off all services', '1000 welcome points', '2 free services/month', 'Complimentary spa session', 'Dedicated stylist', 'Exclusive events access', 'Priority booking', 'Birthday luxury treatment']) },
  ];
  for (const p of plans) {
    await db.insert(schema.membershipPlans).values(p).onConflictDoNothing();
  }
  console.log('✓ Membership plans');

  // Admin user — gated behind an explicit opt-in so it can never be created
  // accidentally against a production database. Production environments
  // must not set ALLOW_DEV_SEED, so this block is skipped by default.
  if (process.env.ALLOW_DEV_SEED !== 'true') {
    console.log('⊘ Skipping admin user creation (set ALLOW_DEV_SEED=true to enable, local/dev only).');
  } else {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@luxe.in';
    const generatedPassword = randomBytes(18).toString('base64url');
    const adminPasswordPlain = process.env.ADMIN_PASSWORD || generatedPassword;
    const adminPasswordHash = await bcrypt.hash(adminPasswordPlain, 12);

    await db.insert(schema.users).values({
      id: 'user-admin',
      name: 'Admin',
      email: adminEmail,
      password: adminPasswordHash,
      role: 'admin',
      referralCode: 'ADMIN-LUXE',
      loyaltyPoints: 0,
      totalSpent: 0,
    }).onConflictDoNothing();

    console.log(`✓ Admin user: ${adminEmail}`);
    if (!process.env.ADMIN_PASSWORD) {
      console.log(`  Generated password (shown once, save it now): ${adminPasswordPlain}`);
    } else {
      console.log('  Password: set from ADMIN_PASSWORD env var');
    }
  }

  console.log('\n✅ Seed complete!');
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
