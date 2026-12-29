import { sqliteTable, text, integer, real, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// ─── NextAuth required tables ────────────────────────────────────────────────

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name'),
  email: text('email').notNull().unique(),
  emailVerified: integer('emailVerified', { mode: 'timestamp_ms' }),
  image: text('image'),
  // Auth
  password: text('password'),
  role: text('role').default('user'), // 'user' | 'admin'
  // Profile
  phone: text('phone'),
  birthday: text('birthday'),
  defaultLocation: text('default_location'),
  loyaltyPoints: integer('loyalty_points').default(0),
  membershipTier: text('membership_tier').default('none'),
  membershipExpiry: text('membership_expiry'),
  totalSpent: real('total_spent').default(0),
  notificationEmail: integer('notification_email', { mode: 'boolean' }).default(true),
  notificationSms: integer('notification_sms', { mode: 'boolean' }).default(false),
  notificationPush: integer('notification_push', { mode: 'boolean' }).default(false),
  pushSubscription: text('push_subscription'), // JSON string
  referralCode: text('referral_code'),
  referredBy: text('referred_by'),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').default(sql`(datetime('now'))`),
});

export const accounts = sqliteTable('accounts', {
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  provider: text('provider').notNull(),
  providerAccountId: text('providerAccountId').notNull(),
  refresh_token: text('refresh_token'),
  access_token: text('access_token'),
  expires_at: integer('expires_at'),
  token_type: text('token_type'),
  scope: text('scope'),
  id_token: text('id_token'),
  session_state: text('session_state'),
});

export const sessions = sqliteTable('sessions', {
  sessionToken: text('sessionToken').primaryKey(),
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expires: integer('expires', { mode: 'timestamp_ms' }).notNull(),
});

export const verificationTokens = sqliteTable('verificationTokens', {
  identifier: text('identifier').notNull(),
  token: text('token').notNull(),
  expires: integer('expires', { mode: 'timestamp_ms' }).notNull(),
});

// ─── Business tables ──────────────────────────────────────────────────────────

export const serviceCategories = sqliteTable('service_categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  icon: text('icon'),
  description: text('description'),
  imageUrl: text('image_url'),
  colorHex: text('color_hex'),
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
  sortOrder: integer('sort_order').default(0),
});

export const services = sqliteTable('services', {
  id: text('id').primaryKey(),
  categoryId: text('category_id').references(() => serviceCategories.id),
  name: text('name').notNull(),
  slug: text('slug').notNull(),
  description: text('description'),
  price: real('price').notNull().default(0),
  durationMinutes: integer('duration_minutes').default(60),
  imageUrl: text('image_url'),
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
  isPopular: integer('is_popular', { mode: 'boolean' }).default(false),
  tags: text('tags'), // JSON array string
  sortOrder: integer('sort_order').default(0),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});

export const stylists = sqliteTable('stylists', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  role: text('role'),
  bio: text('bio'),
  avatarUrl: text('avatar_url'),
  specialities: text('specialities'), // JSON array
  certifications: text('certifications'), // JSON array
  experienceYears: integer('experience_years').default(0),
  rating: real('rating').default(5.0),
  totalReviews: integer('total_reviews').default(0),
  isAvailable: integer('is_available', { mode: 'boolean' }).default(true),
  isStylistOfMonth: integer('is_stylist_of_month', { mode: 'boolean' }).default(false),
  instagramUrl: text('instagram_url'),
  portfolioImages: text('portfolio_images'), // JSON array
  languagesSpoken: text('languages_spoken'), // JSON array
  sortOrder: integer('sort_order').default(0),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});

export const stylistAvailability = sqliteTable('stylist_availability', {
  id: text('id').primaryKey(),
  stylistId: text('stylist_id').notNull().references(() => stylists.id, { onDelete: 'cascade' }),
  dayOfWeek: integer('day_of_week').notNull(), // 0=Sunday
  startTime: text('start_time').default('09:00'),
  endTime: text('end_time').default('20:00'),
  slotDurationMins: integer('slot_duration_mins').default(30),
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
});

export const stylistServiceMap = sqliteTable('stylist_service_map', {
  stylistId: text('stylist_id').notNull().references(() => stylists.id, { onDelete: 'cascade' }),
  serviceId: text('service_id').notNull().references(() => services.id, { onDelete: 'cascade' }),
});

export const bookings = sqliteTable('bookings', {
  id: text('id').primaryKey(),
  bookingRef: text('booking_ref'),
  userId: text('user_id').references(() => users.id),
  serviceId: text('service_id').references(() => services.id),
  stylistId: text('stylist_id').references(() => stylists.id),
  bookingDate: text('booking_date').notNull(),
  bookingTime: text('booking_time').notNull(),
  durationMinutes: integer('duration_minutes').default(60),
  amount: real('amount').default(0),
  discountAmount: real('discount_amount'),
  couponCode: text('coupon_code'),
  customerName: text('customer_name'),
  customerPhone: text('customer_phone'),
  customerEmail: text('customer_email'),
  specialRequests: text('special_requests'),
  referenceImageUrl: text('reference_image_url'),
  status: text('status').default('confirmed'), // confirmed | cancelled | completed | no_show
  paymentStatus: text('payment_status').default('pay_at_salon'), // pay_at_salon | paid | refunded
  paymentMethod: text('payment_method'),
  razorpayOrderId: text('razorpay_order_id'),
  razorpayPaymentId: text('razorpay_payment_id'),
  loyaltyPointsEarned: integer('loyalty_points_earned'),
  loyaltyPointsUsed: integer('loyalty_points_used'),
  reminderSent: integer('reminder_sent', { mode: 'boolean' }).default(false),
  rescheduledFrom: text('rescheduled_from'),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').default(sql`(datetime('now'))`),
}, (table) => ({
  // Defense-in-depth against the race condition where two concurrent requests both
  // pass the application-level slot-conflict check before either has committed.
  slotUnique: uniqueIndex('bookings_stylist_slot_unique')
    .on(table.stylistId, table.bookingDate, table.bookingTime)
    .where(sql`${table.status} != 'cancelled'`),
}));

export const bookingServices = sqliteTable('booking_services', {
  id: text('id').primaryKey(),
  bookingId: text('booking_id').notNull().references(() => bookings.id, { onDelete: 'cascade' }),
  serviceId: text('service_id').notNull().references(() => services.id),
  price: real('price'),
  durationMinutes: integer('duration_minutes'),
});

export const reviews = sqliteTable('reviews', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id),
  serviceId: text('service_id').references(() => services.id),
  stylistId: text('stylist_id').references(() => stylists.id),
  bookingId: text('booking_id').references(() => bookings.id),
  rating: integer('rating').notNull(),
  reviewText: text('review_text'),
  reviewImages: text('review_images'), // JSON array
  isApproved: integer('is_approved', { mode: 'boolean' }).default(false),
  isVerified: integer('is_verified', { mode: 'boolean' }).default(false),
  helpfulCount: integer('helpful_count').default(0),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});

export const gallery = sqliteTable('gallery', {
  id: text('id').primaryKey(),
  imageUrl: text('image_url').notNull(),
  beforeImageUrl: text('before_image_url'),
  title: text('title'),
  category: text('category'),
  serviceId: text('service_id').references(() => services.id),
  stylistId: text('stylist_id').references(() => stylists.id),
  isFeatured: integer('is_featured', { mode: 'boolean' }).default(false),
  sortOrder: integer('sort_order').default(0),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});

export const membershipPlans = sqliteTable('membership_plans', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  tier: text('tier'),
  priceMonthly: real('price_monthly').notNull(),
  priceAnnual: real('price_annual'),
  discountPct: real('discount_pct').default(0),
  welcomePoints: integer('welcome_points').default(0),
  benefits: text('benefits'), // JSON array
  freeServices: text('free_services'), // JSON
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
  isPopular: integer('is_popular', { mode: 'boolean' }).default(false),
});

export const userMemberships = sqliteTable('user_memberships', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  planId: text('plan_id').notNull().references(() => membershipPlans.id),
  status: text('status').default('active'), // active | cancelled | expired
  billingCycle: text('billing_cycle').default('monthly'),
  startedAt: text('started_at').default(sql`(datetime('now'))`),
  expiresAt: text('expires_at'),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});

export const coupons = sqliteTable('coupons', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(),
  discountType: text('discount_type').notNull(), // percent | flat
  discountValue: real('discount_value').notNull(),
  minOrderValue: real('min_order_value'),
  maxDiscount: real('max_discount'),
  maxUses: integer('max_uses'),
  usedCount: integer('used_count').default(0),
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
  validFrom: text('valid_from'),
  validUntil: text('valid_until'),
});

export const giftVouchers = sqliteTable('gift_vouchers', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(),
  purchaserId: text('purchaser_id').references(() => users.id),
  recipientName: text('recipient_name'),
  recipientEmail: text('recipient_email'),
  personalMessage: text('personal_message'),
  amount: real('amount').notNull(),
  balance: real('balance').notNull(),
  razorpayPaymentId: text('razorpay_payment_id'),
  isDelivered: integer('is_delivered', { mode: 'boolean' }).default(false),
  expiresAt: text('expires_at'),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});

export const loyaltyTransactions = sqliteTable('loyalty_transactions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  bookingId: text('booking_id').references(() => bookings.id),
  type: text('type').notNull(), // earned | redeemed | bonus | expired
  points: integer('points').notNull(),
  description: text('description'),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});

export const savedLooks = sqliteTable('saved_looks', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  galleryId: text('gallery_id').references(() => gallery.id),
  moodBoard: text('mood_board'),
  savedAt: text('saved_at').default(sql`(datetime('now'))`),
});

export const servicePackages = sqliteTable('service_packages', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id),
  name: text('name').notNull(),
  serviceIds: text('service_ids'), // JSON array of service IDs
  totalPrice: real('total_price').default(0),
  discountPct: real('discount_pct').default(0),
  isSaved: integer('is_saved', { mode: 'boolean' }).default(false),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});

export const waitlist = sqliteTable('waitlist', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id),
  serviceId: text('service_id').notNull().references(() => services.id),
  stylistId: text('stylist_id').references(() => stylists.id),
  desiredDate: text('desired_date').notNull(),
  desiredTime: text('desired_time'),
  position: integer('position').default(0),
  isNotified: integer('is_notified', { mode: 'boolean' }).default(false),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});

export const newsletterSubscribers = sqliteTable('newsletter_subscribers', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  firstName: text('first_name'),
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
  discountSent: integer('discount_sent', { mode: 'boolean' }).default(false),
  subscribedAt: text('subscribed_at').default(sql`(datetime('now'))`),
});

export const contactMessages = sqliteTable('contact_messages', {
  id: text('id').primaryKey(),
  name: text('name'),
  email: text('email'),
  phone: text('phone'),
  subject: text('subject'),
  message: text('message'),
  attachmentUrl: text('attachment_url'),
  isRead: integer('is_read', { mode: 'boolean' }).default(false),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});

export const blogPosts = sqliteTable('blog_posts', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  content: text('content'),
  excerpt: text('excerpt'),
  authorName: text('author_name'),
  category: text('category'),
  tags: text('tags'), // JSON array
  coverImageUrl: text('cover_image_url'),
  readTimeMins: integer('read_time_mins').default(5),
  isPublished: integer('is_published', { mode: 'boolean' }).default(false),
  publishedAt: text('published_at'),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});

export const notificationLogs = sqliteTable('notification_logs', {
  id: text('id').primaryKey(),
  targetEmail: text('target_email').notNull(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  provider: text('provider', { enum: ['novu', 'nodemailer'] }).notNull(),
  status: text('status', { enum: ['sent', 'failed', 'skipped'] }).notNull(),
  channel: text('channel').notNull().default('email'),
  // For 'failed' rows this holds the error message; for 'skipped' rows it holds the skip reason.
  errorMessage: text('error_message'),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});
