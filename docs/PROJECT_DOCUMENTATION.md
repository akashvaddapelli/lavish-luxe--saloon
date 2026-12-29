# LUMIÈRE ATELIER — Project Documentation

> **Onboarding reference for developers joining the project.**
> Generated from source code on 2026-06-06. All schema, API, and flow details are derived directly from the codebase.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Folder Structure](#3-folder-structure)
4. [Architecture](#4-architecture)
5. [Authentication & Authorization](#5-authentication--authorization)
6. [Database Schema](#6-database-schema)
7. [API Reference](#7-api-reference)
8. [Booking Flow](#8-booking-flow)
9. [User Features](#9-user-features)
10. [Admin Features](#10-admin-features)
11. [Notification System](#11-notification-system)
12. [Environment Variables](#12-environment-variables)
13. [Local Development Setup](#13-local-development-setup)
14. [Deployment Notes](#14-deployment-notes)
15. [Testing Summary](#15-testing-summary)
16. [Known Issues](#16-known-issues)
17. [Fixes Applied](#17-fixes-applied)
18. [Future Improvements](#18-future-improvements)

---

## 1. Project Overview

### Purpose

**LUMIÈRE ATELIER** is a full-stack web application for a premium unisex salon and spa. It enables customers to browse services, book appointments online, manage their profiles, and track loyalty points. Staff admins can manage bookings, services, users, and send notifications through a dedicated dashboard.

### Features

| Category | Feature |
|---|---|
| Public | Marketing homepage, services catalog, gallery, about, contact |
| Booking | 6-step appointment wizard, guest or authenticated checkout |
| Coupons | Coupon validation with percent/flat discount calculation |
| Membership | Tiered plans (Silver / Gold / Platinum) |
| Loyalty | Points tracking schema (earning logic is a future improvement) |
| Profile | 7-tab user dashboard (overview, bookings, membership, loyalty, vouchers, referrals, settings) |
| Admin | Dashboard KPIs, booking management, service CRUD, user management, notifications |
| Notifications | Admin-to-user email broadcast via Gmail SMTP |

### User Roles

| Role | Access |
|---|---|
| `user` (default) | Public pages, booking, profile, loyalty, membership |
| `admin` | All user access + full admin panel at `/admin/*` |

Role is stored in the `users.role` column. Client-side guard: `AdminGuard` component. Server-side guard: `checkAdmin()` helper in every admin API route — re-queries DB on every request for authoritative enforcement.

---

## 2. Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Framework | Next.js (App Router) | 15.1.0 |
| Language | TypeScript | 5.8.3 |
| Auth | Auth.js (NextAuth v5 beta) | 5.0.0-beta.31 |
| Auth adapter | `@auth/drizzle-adapter` | 1.7.0 |
| ORM | Drizzle ORM | 0.38.0 |
| Database | Turso (libSQL) in prod / local SQLite in dev | `@libsql/client` 0.14.0 |
| Styling | Tailwind CSS | 3.4.17 |
| Animations | Framer Motion | 11.18.2 |
| UI primitives | Radix UI (40+ components) | various |
| Icons | Lucide React | 0.462.0 |
| Forms | React Hook Form + Zod | 7.61.1 / 3.25.76 |
| Data fetching | TanStack React Query | 5.83.0 |
| Date utilities | date-fns, dayjs | 3.6.0 / 1.11.19 |
| Charts | Recharts | 2.15.4 |
| Carousel | Embla Carousel | 8.6.0 |
| Email | Nodemailer | 8.0.10 |
| Password hashing | bcryptjs | 2.4.3 |
| Toast | react-hot-toast, sonner | 2.6.0 / 1.7.4 |
| Dev tooling | Drizzle Kit, tsx | 0.29.0 / latest |

### Fonts (custom Tailwind config)

- **Headline / Display:** Cormorant Garamond, Playfair Display
- **Body:** Jost

---

## 3. Folder Structure

```
saloon-booking-nextjs/
├── app/                        # Next.js App Router — pages & API routes
│   ├── layout.tsx              # Root layout: SessionProvider, ThemeProvider, QueryProvider
│   ├── page.tsx                # Homepage (composes 10 section components)
│   ├── globals.css             # Tailwind directives + CSS custom properties (theme tokens)
│   ├── auth/page.tsx           # Combined login / register page
│   ├── about/page.tsx          # Brand story
│   ├── contact/page.tsx        # Contact form
│   ├── gallery/page.tsx        # Full gallery ('use client')
│   ├── gift-vouchers/page.tsx  # Gift voucher inquiry
│   ├── membership/page.tsx     # Membership plan cards
│   ├── profile/page.tsx        # 7-tab user dashboard
│   ├── services/page.tsx       # Public service catalog
│   ├── book/page.tsx           # 6-step booking wizard ('use client')
│   ├── admin/
│   │   ├── page.tsx            # Admin index (redirect to dashboard)
│   │   ├── dashboard/page.tsx  # Stats + recent bookings
│   │   ├── bookings/page.tsx   # Bookings table + status filters
│   │   ├── services/page.tsx   # Service CRUD
│   │   ├── users/page.tsx      # User management
│   │   └── notifications/page.tsx  # Email broadcast composer
│   └── api/                    # REST route handlers
│       ├── auth/[...nextauth]/route.ts
│       ├── auth/register/route.ts
│       ├── bookings/route.ts
│       ├── categories/route.ts
│       ├── contact/route.ts
│       ├── coupons/validate/route.ts
│       ├── loyalty/route.ts
│       ├── membership/plans/route.ts
│       ├── newsletter/route.ts
│       ├── profile/route.ts
│       ├── services/route.ts
│       ├── stylists/route.ts
│       └── admin/
│           ├── dashboard/route.ts
│           ├── bookings/route.ts
│           ├── bookings/[id]/route.ts
│           ├── services/route.ts
│           ├── services/[id]/route.ts
│           ├── users/route.ts
│           ├── users/[id]/route.ts
│           └── notifications/route.ts
│
├── components/
│   ├── admin/
│   │   ├── AdminGuard.tsx      # Client-side admin auth check; redirects to /auth
│   │   └── AdminLayout.tsx     # Sidebar + main content shell for admin pages
│   ├── booking/
│   │   ├── ServiceStep.tsx
│   │   ├── StylistStep.tsx
│   │   ├── DateStep.tsx
│   │   ├── TimeStep.tsx
│   │   ├── DetailsStep.tsx
│   │   ├── PaymentStep.tsx
│   │   └── ConfirmationStep.tsx
│   ├── home/
│   │   ├── HeroSection.tsx
│   │   ├── CategoriesSection.tsx
│   │   ├── StatsSection.tsx
│   │   ├── GalleryPreview.tsx
│   │   ├── ReviewsSection.tsx
│   │   ├── TeamSection.tsx
│   │   ├── CTASection.tsx
│   │   ├── ContactPreview.tsx
│   │   ├── NewsletterSection.tsx
│   │   └── FooterSection.tsx
│   ├── layout/
│   │   ├── Layout.tsx          # Public page wrapper (Header + slot + Footer)
│   │   ├── Header.tsx          # Fixed top nav with sign-in / profile links
│   │   └── BottomNav.tsx       # Mobile bottom navigation
│   ├── ui/
│   │   ├── BackToTop.tsx
│   │   ├── FadeUp.tsx          # Framer Motion scroll-triggered fade
│   │   ├── ScrollProgress.tsx  # Page scroll progress bar
│   │   ├── SectionHeading.tsx
│   │   └── SlideIn.tsx
│   └── QueryProvider.tsx       # TanStack Query client wrapper
│
├── lib/
│   ├── auth.ts                 # NextAuth v5 config (JWT, Credentials, Google)
│   ├── db.ts                   # Drizzle + libSQL client (Turso / local SQLite)
│   ├── schema.ts               # 20 database table definitions
│   ├── mailer.ts               # Nodemailer SMTP transporter + sendEmail()
│   └── utils.ts                # cn() Tailwind class merger
│
├── docs/
│   └── PROJECT_DOCUMENTATION.md  # This file
│
├── scripts/
│   └── seed.ts                 # Database seed script
│
├── drizzle/                    # Versioned migration SQL (committed to git)
├── drizzle.config.ts           # Drizzle Kit config
├── next.config.ts              # Next.js config (remote image domains)
├── tailwind.config.ts          # Extended Tailwind theme
├── tsconfig.json
├── package.json
├── .env.example
└── .env.local                  # Local secrets (never commit)
```

---

## 4. Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                        Browser                           │
│  Next.js App Router (RSC + Client Components)            │
│  TanStack React Query · Framer Motion · Tailwind CSS     │
└────────────────────┬─────────────────────────────────────┘
                     │ HTTP / fetch
┌────────────────────▼─────────────────────────────────────┐
│               Next.js API Routes  (app/api/**)            │
│  Auth.js JWT middleware · checkAdmin() DB re-check        │
└────────────────────┬─────────────────────────────────────┘
                     │ Drizzle ORM
┌────────────────────▼─────────────────────────────────────┐
│         Turso (libSQL / SQLite)                           │
│  Remote: libsql://*.turso.io  Dev: file:local.db          │
└──────────────────────────────────────────────────────────┘
                     │ SMTP
┌────────────────────▼─────────────────────────────────────┐
│         Gmail SMTP  (Nodemailer)                          │
│  smtp.gmail.com:587  TLS STARTTLS                         │
└──────────────────────────────────────────────────────────┘
```

### Request Flow (typical page load)

```
User visits /book
  → Next.js renders BookPage (RSC shell)
  → Client component hydrates
  → React Query fires: GET /api/categories, GET /api/services, GET /api/stylists
  → API routes query Turso via Drizzle ORM
  → JSON returned, components re-render with data
```

### Data Flow (booking submission)

```
User fills 6-step wizard
  → Click "Confirm Booking"
  → POST /api/bookings  { service_id, stylist_id, booking_date, … }
  → API validates session (optional), inserts row into bookings table
  → Returns { bookingRef: "LUX-XXXX" }
  → ConfirmationStep displays booking reference
```

### Admin Flow

```
Admin navigates to /admin/bookings
  → AdminGuard checks session.user.role === 'admin' client-side
  → If not admin → redirect to /auth
  → AdminLayout renders sidebar + content
  → Page fetches GET /api/admin/bookings
  → API handler calls checkAdmin() — queries DB for role (server-side re-check)
  → Returns bookings array with joined service/stylist/user data
```

### User Flow

```
New user:
  /auth → fills register form → POST /api/auth/register
  → bcrypt hashes password, inserts into users table (role: 'user')
  → Redirected to /auth login

Returning user:
  /auth → fills login form → NextAuth Credentials provider
  → authorize() verifies bcrypt → returns user object
  → jwt() callback: writes id + DB-fetched role into JWT
  → session() callback: hydrates session.user.id and role
  → Redirect to previous page or home
```

---

## 5. Authentication & Authorization

### Auth.js Configuration (`lib/auth.ts`)

```typescript
export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: DrizzleAdapter(db, { usersTable, accountsTable, sessionsTable, verificationTokensTable }),
  session: { strategy: 'jwt' },   // Database sessions table unused
  providers: [
    // Google: only enabled when both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are set
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [Google({ clientId, clientSecret })]
      : []),
    Credentials({ credentials: { email, password }, authorize }),
  ],
  callbacks: { jwt, session },
  pages: { signIn: '/auth' },
});
```

### JWT Strategy

The session uses JWTs exclusively (`strategy: 'jwt'`). The `sessions` database table is present (required by the adapter schema) but not actively used for session storage.

**JWT callback — fires on every sign-in:**
1. Receives the user object returned by `authorize()`
2. Queries the database for the user's current `role`
3. Persists `token.id` and `token.role` into the signed JWT

**Session callback — fires on every request that reads the session:**
1. Reads `token.id` and `token.role`
2. Writes them onto `session.user.id` and `session.user.role`

> **Important:** The role in the JWT is only updated at sign-in time. If an admin changes a user's role, the affected user must sign out and back in for the JWT to reflect the new role. All server-side admin API routes mitigate this by calling `checkAdmin()` which re-queries the database directly.

### Admin Protection (two layers)

| Layer | Where | Mechanism |
|---|---|---|
| Client | `components/admin/AdminGuard.tsx` | Reads `session.user.role`; redirects to `/auth` if not `'admin'` |
| Server | Every `app/api/admin/**/route.ts` | `checkAdmin()` queries `users` table via Drizzle; returns `null` → 403 if not admin |

### Session Flow

```
Sign in → NextAuth issues signed JWT (HttpOnly cookie)
  ↓
Every page / API call → auth() unwraps the JWT
  ↓
session.user = { id, email, name, image, role }
  ↓
Admin API routes → additionally re-query DB role via checkAdmin()
```

---

## 6. Database Schema

All tables use SQLite (Turso libSQL). Primary keys are `text` UUIDs. Timestamps default to `datetime('now')`.

### ER Diagram

```mermaid
erDiagram
  users {
    text id PK
    text email UK
    text password
    text role
    text name
    text phone
    text birthday
    integer loyalty_points
    text membership_tier
    text membership_expiry
    real total_spent
    boolean notification_email
    boolean notification_sms
    boolean notification_push
    text referral_code
    text referred_by
    text created_at
    text updated_at
  }

  accounts {
    text userId FK
    text provider
    text providerAccountId
    text type
    text access_token
    text refresh_token
  }

  sessions {
    text sessionToken PK
    text userId FK
    integer expires
  }

  verificationTokens {
    text identifier
    text token
    integer expires
  }

  service_categories {
    text id PK
    text name
    text slug UK
    text icon
    text description
    boolean is_active
    integer sort_order
  }

  services {
    text id PK
    text category_id FK
    text name
    text slug
    real price
    integer duration_minutes
    boolean is_active
    boolean is_popular
    text tags
    text created_at
  }

  stylists {
    text id PK
    text name
    text role
    real rating
    integer experience_years
    text specialities
    boolean is_available
    boolean is_stylist_of_month
    text created_at
  }

  stylist_availability {
    text id PK
    text stylist_id FK
    integer day_of_week
    text start_time
    text end_time
    integer slot_duration_mins
    boolean is_active
  }

  stylist_service_map {
    text stylist_id FK
    text service_id FK
  }

  bookings {
    text id PK
    text booking_ref
    text user_id FK
    text service_id FK
    text stylist_id FK
    text booking_date
    text booking_time
    integer duration_minutes
    real amount
    real discount_amount
    text coupon_code
    text customer_name
    text customer_phone
    text customer_email
    text status
    text payment_status
    text razorpay_order_id
    text razorpay_payment_id
    integer loyalty_points_earned
    integer loyalty_points_used
    boolean reminder_sent
    text created_at
    text updated_at
  }

  coupons {
    text id PK
    text code UK
    text discount_type
    real discount_value
    real min_order_value
    real max_discount
    integer max_uses
    integer used_count
    boolean is_active
    text valid_from
    text valid_until
  }

  membership_plans {
    text id PK
    text name
    text slug UK
    text tier
    real price_monthly
    real price_annual
    real discount_pct
    integer welcome_points
    text benefits
    boolean is_active
    boolean is_popular
  }

  user_memberships {
    text id PK
    text user_id FK
    text plan_id FK
    text status
    text billing_cycle
    text started_at
    text expires_at
  }

  loyalty_transactions {
    text id PK
    text user_id FK
    text booking_id FK
    text type
    integer points
    text description
    text created_at
  }

  gift_vouchers {
    text id PK
    text code UK
    text purchaser_id FK
    text recipient_name
    text recipient_email
    real amount
    real balance
    text expires_at
    text created_at
  }

  reviews {
    text id PK
    text user_id FK
    text service_id FK
    text stylist_id FK
    text booking_id FK
    integer rating
    text review_text
    boolean is_approved
    boolean is_verified
    text created_at
  }

  gallery {
    text id PK
    text image_url
    text before_image_url
    text title
    text category
    text service_id FK
    text stylist_id FK
    boolean is_featured
    text created_at
  }

  newsletter_subscribers {
    text id PK
    text email UK
    text first_name
    boolean is_active
    boolean discount_sent
    text subscribed_at
  }

  contact_messages {
    text id PK
    text name
    text email
    text phone
    text subject
    text message
    boolean is_read
    text created_at
  }

  blog_posts {
    text id PK
    text slug UK
    text title
    text content
    text author_name
    boolean is_published
    text published_at
    text created_at
  }

  saved_looks {
    text id PK
    text user_id FK
    text gallery_id FK
    text mood_board
    text saved_at
  }

  service_packages {
    text id PK
    text user_id FK
    text name
    text service_ids
    real total_price
    real discount_pct
    text created_at
  }

  waitlist {
    text id PK
    text user_id FK
    text service_id FK
    text stylist_id FK
    text desired_date
    integer position
    boolean is_notified
    text created_at
  }

  users ||--o{ accounts : "has OAuth accounts"
  users ||--o{ sessions : "has sessions"
  users ||--o{ bookings : "places bookings"
  users ||--o{ loyalty_transactions : "earns/redeems points"
  users ||--o{ user_memberships : "subscribes to plan"
  users ||--o{ gift_vouchers : "purchases vouchers"
  users ||--o{ reviews : "writes reviews"
  users ||--o{ saved_looks : "saves looks"
  users ||--o{ service_packages : "creates packages"
  users ||--o{ waitlist : "joins waitlist"
  service_categories ||--o{ services : "contains"
  services ||--o{ bookings : "booked via"
  services ||--o{ stylist_service_map : "offered by"
  services ||--o{ reviews : "reviewed for"
  services ||--o{ gallery : "shown in"
  services ||--o{ waitlist : "waitlisted for"
  stylists ||--o{ bookings : "assigned to"
  stylists ||--o{ stylist_service_map : "performs"
  stylists ||--o{ stylist_availability : "has schedule"
  stylists ||--o{ reviews : "reviewed as"
  stylists ||--o{ gallery : "showcased in"
  stylists ||--o{ waitlist : "requested in"
  membership_plans ||--o{ user_memberships : "subscribed via"
  bookings ||--o{ loyalty_transactions : "generates"
  bookings ||--o{ reviews : "reviewed after"
  gallery ||--o{ saved_looks : "saved via"
```

### Table Details

#### `users`

| Column | Type | Notes |
|---|---|---|
| `id` | `text` PK | UUID |
| `email` | `text` UNIQUE NOT NULL | Login identifier |
| `password` | `text` | bcrypt hash; null for OAuth users |
| `role` | `text` | `'user'` (default) or `'admin'` |
| `name` | `text` | Display name |
| `phone` | `text` | |
| `birthday` | `text` | ISO date string |
| `image` | `text` | Avatar URL |
| `loyalty_points` | `integer` | Running total, default `0` |
| `membership_tier` | `text` | `'none'` / `'silver'` / `'gold'` / `'platinum'` |
| `membership_expiry` | `text` | ISO date string |
| `total_spent` | `real` | Lifetime spend in INR |
| `notification_email` | `boolean` | Default `true` |
| `notification_sms` | `boolean` | Default `false` |
| `notification_push` | `boolean` | Default `false` |
| `push_subscription` | `text` | JSON (Web Push subscription object) |
| `referral_code` | `text` | User's own shareable code |
| `referred_by` | `text` | Code used at registration |
| `created_at` | `text` | `datetime('now')` |
| `updated_at` | `text` | `datetime('now')` |

#### `accounts` (NextAuth OAuth)

| Column | Type | Notes |
|---|---|---|
| `userId` | `text` FK → `users.id` (cascade delete) | |
| `provider` | `text` | e.g. `'google'` |
| `providerAccountId` | `text` | Provider's user ID |
| `type` | `text` | `'oauth'` / `'email'` |
| `access_token` | `text` | |
| `refresh_token` | `text` | |
| `expires_at` | `integer` | Unix timestamp |
| `id_token` | `text` | |
| `scope` | `text` | |

#### `sessions` (unused with JWT strategy)

| Column | Type |
|---|---|
| `sessionToken` | `text` PK |
| `userId` | `text` FK → `users.id` |
| `expires` | `integer` timestamp_ms |

#### `service_categories`

| Column | Type | Notes |
|---|---|---|
| `id` | `text` PK | |
| `name` | `text` NOT NULL | e.g. `"Hair"` |
| `slug` | `text` UNIQUE | e.g. `"hair"` |
| `icon` | `text` | Emoji or icon name |
| `description` | `text` | |
| `image_url` | `text` | |
| `color_hex` | `text` | Brand colour per category |
| `is_active` | `boolean` | Default `true` |
| `sort_order` | `integer` | Default `0` |

**Seeded categories:** Hair, Skin & Face, Nails, Makeup, Men's Grooming, Bridal, Spa & Wellness

#### `services`

| Column | Type | Notes |
|---|---|---|
| `id` | `text` PK | |
| `category_id` | `text` FK → `service_categories.id` | |
| `name` | `text` NOT NULL | |
| `slug` | `text` | |
| `description` | `text` | |
| `price` | `real` NOT NULL | INR |
| `duration_minutes` | `integer` | Default `60` |
| `image_url` | `text` | |
| `is_active` | `boolean` | Default `true` |
| `is_popular` | `boolean` | Default `false` |
| `tags` | `text` | JSON array string |
| `sort_order` | `integer` | |
| `created_at` | `text` | |

**Seeded services (12):** Signature Haircut ₹1200/45 min, Colour Treatment ₹3500/90 min, Bridal Makeup ₹5000/120 min, etc.

#### `stylists`

| Column | Type | Notes |
|---|---|---|
| `id` | `text` PK | |
| `name` | `text` NOT NULL | |
| `role` | `text` | Job title (e.g. `"Senior Colorist"`) |
| `bio` | `text` | |
| `avatar_url` | `text` | |
| `specialities` | `text` | JSON array |
| `certifications` | `text` | JSON array |
| `experience_years` | `integer` | |
| `rating` | `real` | Default `5.0` |
| `total_reviews` | `integer` | Default `0` |
| `is_available` | `boolean` | Default `true` |
| `is_stylist_of_month` | `boolean` | |
| `instagram_url` | `text` | |
| `portfolio_images` | `text` | JSON array |
| `languages_spoken` | `text` | JSON array |
| `sort_order` | `integer` | |

**Seeded stylists:** Priya (4.9★), Arjun (4.8★), Sunita (4.7★), Rahul (4.8★)

#### `stylist_availability`

| Column | Type | Notes |
|---|---|---|
| `id` | `text` PK | |
| `stylist_id` | `text` FK → `stylists.id` CASCADE | |
| `day_of_week` | `integer` | 0 = Sunday … 6 = Saturday |
| `start_time` | `text` | `"HH:mm"` format, default `"09:00"` |
| `end_time` | `text` | default `"20:00"` |
| `slot_duration_mins` | `integer` | default `30` |
| `is_active` | `boolean` | |

#### `stylist_service_map` (M:N junction)

| Column | Type |
|---|---|
| `stylist_id` | `text` FK → `stylists.id` CASCADE |
| `service_id` | `text` FK → `services.id` CASCADE |

#### `bookings`

| Column | Type | Notes |
|---|---|---|
| `id` | `text` PK | UUID |
| `booking_ref` | `text` | e.g. `"LUX-AB3D"` — Math.random base36, not crypto-safe |
| `user_id` | `text` FK → `users.id` | Nullable — guest bookings allowed |
| `service_id` | `text` FK → `services.id` | |
| `stylist_id` | `text` FK → `stylists.id` | |
| `booking_date` | `text` NOT NULL | `"YYYY-MM-DD"` |
| `booking_time` | `text` NOT NULL | `"HH:mm"` |
| `duration_minutes` | `integer` | Sum of selected service durations |
| `amount` | `real` | Final amount after discounts, in INR |
| `discount_amount` | `real` | Coupon discount applied |
| `coupon_code` | `text` | Coupon code if used |
| `customer_name` | `text` | Captured at booking time |
| `customer_phone` | `text` | |
| `customer_email` | `text` | |
| `special_requests` | `text` | Free text |
| `reference_image_url` | `text` | Style reference image |
| `status` | `text` | `'confirmed'` / `'cancelled'` / `'completed'` / `'no_show'` |
| `payment_status` | `text` | `'pay_at_salon'` / `'paid'` / `'refunded'` |
| `payment_method` | `text` | |
| `razorpay_order_id` | `text` | Future use (Razorpay not integrated) |
| `razorpay_payment_id` | `text` | Future use |
| `loyalty_points_earned` | `integer` | Not yet auto-computed |
| `loyalty_points_used` | `integer` | Not yet implemented |
| `reminder_sent` | `boolean` | Default `false` |
| `rescheduled_from` | `text` | Previous booking ID if rescheduled |
| `created_at` | `text` | |
| `updated_at` | `text` | |

#### `coupons`

| Column | Type | Notes |
|---|---|---|
| `id` | `text` PK | |
| `code` | `text` UNIQUE | Uppercase code e.g. `"WELCOME20"` |
| `discount_type` | `text` NOT NULL | `'percent'` or `'flat'` |
| `discount_value` | `real` NOT NULL | Percentage or flat amount |
| `min_order_value` | `real` | Minimum cart total to apply |
| `max_discount` | `real` | Cap for percent discounts |
| `max_uses` | `integer` | Total uses allowed; null = unlimited |
| `used_count` | `integer` | Default `0` |
| `is_active` | `boolean` | Default `true` |
| `valid_from` | `text` | ISO date |
| `valid_until` | `text` | ISO date |

**Seeded coupons:**

| Code | Type | Value | Min Order |
|---|---|---|---|
| `WELCOME20` | percent | 20% | — |
| `FLAT500` | flat | ₹500 | — |
| `LUXE15` | percent | 15% | — |

#### `membership_plans`

| Column | Type | Notes |
|---|---|---|
| `id` | `text` PK | |
| `name` | `text` NOT NULL | |
| `slug` | `text` UNIQUE | |
| `tier` | `text` | |
| `price_monthly` | `real` NOT NULL | INR/month |
| `price_annual` | `real` | INR/year |
| `discount_pct` | `real` | % off services |
| `welcome_points` | `integer` | Bonus loyalty points on join |
| `benefits` | `text` | JSON array of benefit strings |
| `is_active` | `boolean` | |
| `is_popular` | `boolean` | Highlights "Most Popular" badge |

**Seeded plans:**

| Plan | Monthly | Discount |
|---|---|---|
| Silver | ₹999 | 10% |
| Gold | ₹2499 | 20% (popular) |
| Platinum | ₹4999 | 30% |

#### `user_memberships`

| Column | Type | Notes |
|---|---|---|
| `id` | `text` PK | |
| `user_id` | `text` FK → `users.id` NOT NULL | |
| `plan_id` | `text` FK → `membership_plans.id` NOT NULL | |
| `status` | `text` | `'active'` / `'cancelled'` / `'expired'` |
| `billing_cycle` | `text` | `'monthly'` / `'annual'` |
| `started_at` | `text` | |
| `expires_at` | `text` | |

#### `loyalty_transactions`

| Column | Type | Notes |
|---|---|---|
| `id` | `text` PK | |
| `user_id` | `text` FK → `users.id` NOT NULL | |
| `booking_id` | `text` FK → `bookings.id` | Nullable (manual bonuses) |
| `type` | `text` NOT NULL | `'earned'` / `'redeemed'` / `'bonus'` / `'expired'` |
| `points` | `integer` NOT NULL | |
| `description` | `text` | |
| `created_at` | `text` | |

#### Other Tables (schema present; UI/logic not yet implemented)

| Table | Purpose |
|---|---|
| `reviews` | Service / stylist reviews with moderation flags |
| `gallery` | Gallery images with before/after support |
| `gift_vouchers` | Purchasable and redeemable vouchers |
| `saved_looks` | User mood-board bookmarks from gallery |
| `service_packages` | Bundled multi-service packages |
| `waitlist` | Slot waitlist queue |
| `newsletter_subscribers` | Email list opt-ins |
| `contact_messages` | Contact form submissions |
| `blog_posts` | Blog articles (CMS-ready) |

---

## 7. API Reference

### Authentication / Auth

#### `POST /api/auth/register`

Create a new user account.

**Auth required:** No

**Request body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "SecurePass123"
}
```

**Response `200`:**
```json
{ "success": true }
```

**Response `400`:** Missing fields, email already in use

---

#### `GET|POST /api/auth/[...nextauth]`

NextAuth.js catch-all handler. Powers sign-in, sign-out, session, and OAuth callbacks.

---

### Public Data

#### `GET /api/categories`

Returns all active service categories ordered by `sort_order`.

**Auth required:** No

**Response `200`:**
```json
[
  { "id": "cat_1", "name": "Hair", "slug": "hair", "icon": "✂️", "colorHex": "#..." },
  ...
]
```

---

#### `GET /api/services`

Returns all active services. Filterable by category.

**Auth required:** No

**Query params:** `?category=<categoryId>`

**Response `200`:**
```json
[
  {
    "id": "svc_1",
    "name": "Signature Haircut",
    "price": 1200,
    "durationMinutes": 45,
    "categoryId": "cat_1",
    "isPopular": true
  },
  ...
]
```

---

#### `GET /api/stylists`

Returns all available stylists. Filterable by services they perform.

**Auth required:** No

**Query params:** `?services=<serviceId1>,<serviceId2>`

**Response `200`:**
```json
[
  {
    "id": "sty_1",
    "name": "Priya",
    "role": "Senior Colorist",
    "rating": 4.9,
    "specialities": ["Hair Color", "Highlights"]
  },
  ...
]
```

---

#### `GET /api/membership/plans`

Returns all active membership plans.

**Auth required:** No

**Response `200`:**
```json
[
  {
    "id": "plan_1",
    "name": "Gold",
    "priceMonthly": 2499,
    "discountPct": 20,
    "isPopular": true,
    "benefits": ["20% off all services", "Priority booking", ...]
  },
  ...
]
```

---

#### `POST /api/coupons/validate`

Validate a coupon code and compute discount.

**Auth required:** No

**Request body:**
```json
{ "code": "WELCOME20", "amount": 3500 }
```

**Response `200`:**
```json
{ "discount": 700, "finalAmount": 2800 }
```

**Response `400`:** Invalid / expired / minimum-order-not-met

---

#### `POST /api/contact`

Submit a contact form message (saved to `contact_messages` table).

**Auth required:** No

**Request body:**
```json
{
  "name": "John",
  "email": "john@example.com",
  "phone": "+91 98765 00000",
  "subject": "Inquiry",
  "message": "Hello..."
}
```

**Response `200`:** `{ "success": true }`

---

#### `POST /api/newsletter`

Subscribe an email to the newsletter.

**Auth required:** No

**Request body:** `{ "email": "user@example.com", "firstName": "Jane" }`

**Response `200`:** `{ "success": true }`

---

### Authenticated User Endpoints

#### `GET /api/profile`

Returns the current user's profile.

**Auth required:** Yes

**Response `200`:**
```json
{
  "id": "usr_1",
  "name": "Jane Doe",
  "email": "jane@example.com",
  "phone": "+91 ...",
  "birthday": "1990-05-12",
  "loyaltyPoints": 250,
  "membershipTier": "gold",
  "notificationEmail": true,
  "notificationSms": false
}
```

---

#### `PUT /api/profile`

Update profile fields (`name`, `phone`, `birthday`, notification preferences).

**Auth required:** Yes

**Request body:** Partial profile fields

**Response `200`:** `{ "success": true }`

---

#### `GET /api/bookings`

Returns all bookings for the authenticated user, newest first.

**Auth required:** Yes

**Response `200`:**
```json
[
  {
    "id": "bkg_1",
    "bookingRef": "LUX-AB3D",
    "bookingDate": "2026-06-10",
    "bookingTime": "14:00",
    "status": "confirmed",
    "paymentStatus": "pay_at_salon",
    "amount": 2800,
    "service": { "name": "Signature Haircut" },
    "stylist": { "name": "Priya" }
  },
  ...
]
```

---

#### `POST /api/bookings`

Create a new booking. `userId` is attached from the session if logged in; guest bookings allowed.

**Auth required:** Optional

**Request body:**
```json
{
  "service_id": "svc_1",
  "stylist_id": "sty_1",
  "booking_date": "2026-06-10",
  "booking_time": "14:00",
  "duration_minutes": 45,
  "amount": 2800,
  "customer_name": "Jane Doe",
  "customer_phone": "+91 98765 43210",
  "customer_email": "jane@example.com",
  "special_requests": "Short layers please",
  "coupon_code": "WELCOME20",
  "discount_amount": 700
}
```

**Response `200`:**
```json
{ "success": true, "bookingRef": "LUX-AB3D" }
```

---

#### `GET /api/loyalty`

Returns the authenticated user's loyalty transaction history.

**Auth required:** Yes

**Response `200`:**
```json
[
  { "id": "lt_1", "type": "earned", "points": 120, "description": "Booking LUX-AB3D", "createdAt": "..." },
  ...
]
```

---

### Admin Endpoints

All admin endpoints require an active session with `role === 'admin'`, verified server-side by `checkAdmin()` on each request.

#### `GET /api/admin/dashboard`

Returns dashboard KPIs.

**Response `200`:**
```json
{
  "todayBookings": 5,
  "monthRevenue": 48000,
  "monthBookings": 32,
  "newUsersLast7d": 8,
  "recentBookings": [ ... ]
}
```

---

#### `GET /api/admin/bookings`

Returns all bookings with optional filters.

**Query params:** `?status=confirmed`, `?date=2026-06-10`

**Response `200`:** Array of bookings with joined service, stylist, user data

---

#### `PATCH /api/admin/bookings/[id]`

Update a booking's `status`, `paymentStatus`, or `reminderSent`.

**Request body:**
```json
{ "status": "completed", "paymentStatus": "paid" }
```

**Response `200`:** `{ "success": true }`

---

#### `GET /api/admin/services`

Returns all services, filterable by category.

---

#### `POST /api/admin/services`

Create a new service.

**Request body:**
```json
{
  "name": "Deep Conditioning",
  "categoryId": "cat_1",
  "price": 1800,
  "durationMinutes": 60,
  "description": "...",
  "isActive": true,
  "isPopular": false
}
```

---

#### `PATCH /api/admin/services/[id]`

Update a service.

---

#### `DELETE /api/admin/services/[id]`

Delete a service.

---

#### `GET /api/admin/users`

Returns all users.

**Response `200`:** Array of user records (excludes `password`)

---

#### `PATCH /api/admin/users/[id]`

Update a user's role.

**Request body:** `{ "role": "admin" }` or `{ "role": "user" }`

**Self-demotion guard:** Returns `400` if the acting admin tries to demote themselves.

---

#### `GET /api/admin/notifications`

Returns notification history. Currently returns `[]` (history table not yet implemented).

---

#### `POST /api/admin/notifications`

Send an email notification to a target address.

**Request body:**
```json
{
  "targetEmail": "user@example.com",
  "title": "Special Offer",
  "message": "Book this week and get 15% off.",
  "channels": ["email"]
}
```

**Supported channels:** `["email"]` — `"push"` is listed in the UI but returns a `400` with an informative message.

**Response `200`:**
```json
{ "success": true, "results": { "email": "sent" } }
```

**Response `400`:** Missing fields, invalid email, no supported channels

**Response `500`:** SMTP failure (includes `detail` field with the error message)

---

## 8. Booking Flow

The booking wizard lives in a single client component at [app/book/page.tsx](app/book/page.tsx). All wizard state is held in `useState` hooks and is lost on page refresh.

### Step-by-Step Lifecycle

```
Step 1 — Services
  ┌─────────────────────────────────────────────┐
  │ Fetch GET /api/categories                    │
  │ Fetch GET /api/services                      │
  │ Filter by selectedCategoryId                 │
  │ Multi-select services → accumulate price     │
  │                    and total duration        │
  └──────────────────┬──────────────────────────┘
                     ▼
Step 2 — Stylist
  ┌─────────────────────────────────────────────┐
  │ Fetch GET /api/stylists?services=<ids>       │
  │ Select one stylist or "Any Available"        │
  └──────────────────┬──────────────────────────┘
                     ▼
Step 3 — Date
  ┌─────────────────────────────────────────────┐
  │ Calendar rendered client-side               │
  │ Selects next 30 days (today onward)         │
  │ Resetting selectedTime on date change       │
  └──────────────────┬──────────────────────────┘
                     ▼
Step 4 — Time
  ┌─────────────────────────────────────────────┐
  │ Time grid rendered client-side: 09:00–20:00 │
  │ 30-minute slots                             │
  │ No real availability check (concurrent      │
  │ bookings at same time are allowed)          │
  └──────────────────┬──────────────────────────┘
                     ▼
Step 5 — Details
  ┌─────────────────────────────────────────────┐
  │ Auto-fills from GET /api/profile if logged in│
  │ Fields: Name (required), Phone (required),   │
  │         Email (optional), Special Requests   │
  └──────────────────┬──────────────────────────┘
                     ▼
Step 6 — Confirm & Pay
  ┌─────────────────────────────────────────────┐
  │ Order summary: services, stylist, date/time │
  │ Optional coupon: POST /api/coupons/validate │
  │ "Confirm Booking" → POST /api/bookings      │
  └──────────────────┬──────────────────────────┘
                     ▼
Confirmation Screen
  ┌─────────────────────────────────────────────┐
  │ ConfirmationStep component displayed        │
  │ Shows bookingRef (e.g. "LUX-AB3D")          │
  │ Payment: "Pay at Salon"                     │
  └─────────────────────────────────────────────┘
```

### Booking Reference Format

```
"LUX-" + Math.random().toString(36).slice(2,6).toUpperCase()
```

Generates a 4-character base-36 reference (~1.6 million combinations). Non-cryptographic; collision risk at scale.

### Constraints

- Only the first selected service's `service_id` is stored in the `bookings` table (multi-service booking is a UI feature only).
- No slot availability check — concurrent bookings for the same stylist/time are permitted.
- No double-submit protection on the Confirm button (the `submitting` flag is set on click but the button is not visually disabled during flight).

---

## 9. User Features

### Public Pages

| Page | Path | Description |
|---|---|---|
| Home | `/` | 10-section marketing page |
| Services | `/services` | Full service catalog with category filter |
| Gallery | `/gallery` | Before/after image gallery |
| About | `/about` | Brand story and values |
| Contact | `/contact` | Contact form + map |
| Gift Vouchers | `/gift-vouchers` | Gift voucher inquiry form |
| Membership | `/membership` | Plan comparison cards |

### Home Page Sections

1. **HeroSection** — Full-bleed hero with "Book Appointment" and "Explore Services" CTAs
2. **CategoriesSection** — Women / Men / Kids category tiles
3. **StatsSection** — Hardcoded counters: 15,000+ clients, 8 categories, 6+ stylists, 17 years
4. **GalleryPreview** — 6-tile grid preview linking to `/gallery`
5. **ReviewsSection** — 6 hardcoded reviews, 4.9★ composite rating
6. **TeamSection** — Top stylists from `GET /api/stylists`
7. **CTASection** — Secondary "Book Now" / "Call" section
8. **ContactPreview** — Google Map embed, address, hours, WhatsApp button
9. **NewsletterSection** — Email subscription form (`POST /api/newsletter`)
10. **FooterSection** — Footer nav and social links

### Authentication

- **Register:** `/auth` → fill name/email/password → `POST /api/auth/register`
- **Login:** `/auth` → email/password → NextAuth Credentials flow
- **Google OAuth:** Available if `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set
- **Sign out:** NextAuth `signOut()`

### User Profile Dashboard (`/profile`) — 7 Tabs

| Tab | Content |
|---|---|
| Overview | Name, email, phone, birthday, notification toggle preferences |
| My Bookings | List of user's bookings from `GET /api/bookings` |
| Membership | Current tier, expiry, discount %, points balance, upgrade links |
| Loyalty | Points balance + transaction history from `GET /api/loyalty` |
| Gift Vouchers | Placeholder (no purchase flow yet) |
| Referrals | User's unique referral code |
| Settings | Edit profile (name, phone, birthday) via `PUT /api/profile` |

### Booking

6-step wizard at `/book`. Supports:
- Category filter on services
- Multi-service selection
- Stylist selection (or "Any Available")
- Date selection (next 30 days)
- 30-minute time slots (09:00–20:00)
- Auto-fill from profile (if logged in)
- Coupon code application
- Guest checkout (no account required)

---

## 10. Admin Features

All admin pages are wrapped by `AdminGuard` (client-side redirect) and `AdminLayout` (sidebar nav).

### Dashboard (`/admin/dashboard`)

- **KPI cards:**
  - Today's Bookings (count)
  - Month Revenue (sum of amounts)
  - Month Bookings (count)
  - New Users Last 7 Days (count)
- **Recent Bookings table** — last 10 bookings with service, stylist, status, and amount

**Data source:** `GET /api/admin/dashboard`

### Bookings (`/admin/bookings`)

- Table of all bookings
- **Filters:** status (`confirmed` / `cancelled` / `completed` / `no_show`), date
- **Actions per row:** Update `status` and `paymentStatus` via `PATCH /api/admin/bookings/[id]`

### Services (`/admin/services`)

- List of all services with category, price, duration, status
- **Create:** Form → `POST /api/admin/services`
- **Edit:** Inline or modal → `PATCH /api/admin/services/[id]`
- **Delete:** `DELETE /api/admin/services/[id]`

### Users (`/admin/users`)

- Table of all users (name, email, role, membership tier, loyalty points)
- **Promote to admin:** `PATCH /api/admin/users/[id]` `{ "role": "admin" }`
- **Demote to user:** Same endpoint `{ "role": "user" }`
- **Self-demotion protection:** API returns `400 "Cannot demote yourself"`

### Notifications (`/admin/notifications`)

- **Compose panel:** recipient email, channel toggles (Email / Push), title, message
- **Send:** `POST /api/admin/notifications`
- **History panel:** Displays past notifications. Currently returns empty list (history storage not yet implemented)
- Push channel selection accepted by UI but rejected by API with a descriptive error

---

## 11. Notification System

### Current Implementation

Notifications are implemented for **email only** via Gmail SMTP using Nodemailer. Push notifications are UI-ready but not implemented server-side.

### Infrastructure

| Component | Detail |
|---|---|
| Provider | Gmail SMTP (`smtp.gmail.com:587`) |
| Protocol | STARTTLS (TLS upgrade, `secure: false`) |
| Library | Nodemailer 8.x |
| Credential | Gmail App Password (16-char, spaces stripped) |
| Entry point | `lib/mailer.ts` → `sendEmail(to, subject, html)` |
| Trigger | Admin composes message in `/admin/notifications` → `POST /api/admin/notifications` |

### Environment Variables

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=urira.2025@gmail.com
SMTP_PASSWORD=<16-char app password>
SMTP_FROM="Lumiere Saloon <urira.2025@gmail.com>"
```

### Email Flow

```mermaid
sequenceDiagram
  participant Admin as Admin Browser
  participant API as POST /api/admin/notifications
  participant Check as checkAdmin()
  participant DB as Turso DB
  participant Mailer as lib/mailer.ts
  participant SMTP as Gmail SMTP

  Admin->>API: POST { targetEmail, title, message, channels }
  API->>Check: auth() → check session
  Check->>DB: SELECT role FROM users WHERE id = session.user.id
  DB-->>Check: role = 'admin'
  Check-->>API: session (authorized)
  API->>DB: SELECT id, name FROM users WHERE email = targetEmail
  DB-->>API: { id, name } or null
  API->>Mailer: sendEmail(targetEmail, title, html)
  Mailer->>SMTP: createTransport({ host, port, auth })
  Mailer->>SMTP: transporter.verify()
  SMTP-->>Mailer: verified
  Mailer->>SMTP: sendMail({ from, to, subject, html })
  SMTP-->>Mailer: accepted
  Mailer-->>API: resolved
  API-->>Admin: { success: true, results: { email: "sent" } }
```

### Admin Notification Workflow

1. Admin navigates to `/admin/notifications`
2. Selects channel (Email; Push not yet active)
3. Enters recipient email, title, and message body
4. Clicks **Send Notification**
5. Browser POSTs to `/api/admin/notifications`
6. API validates admin role (DB re-check)
7. API looks up recipient by email (sends regardless of whether they are a registered user)
8. `sendEmail()` creates a Nodemailer transporter from `SMTP_*` env vars
9. `transporter.verify()` is called (SMTP diagnostic, to be removed after testing)
10. Email dispatched; response `{ success: true }` returned to UI
11. Toast notification shown to admin

### Diagnostic Logging (temporary)

`lib/mailer.ts` currently logs SMTP config presence to the server console for debugging a `535 Authentication Failed` issue. These `console.log` statements should be removed before production deployment.

---

## 12. Environment Variables

| Variable | Required | Description |
|---|---|---|
| `AUTH_SECRET` | **Yes** | 32+ byte random string used to sign JWTs. Generate: `openssl rand -base64 32` |
| `AUTH_URL` | **Yes** | Full base URL for NextAuth callbacks. `http://localhost:3000` in dev, production URL in prod |
| `NEXT_PUBLIC_APP_URL` | **Yes** | Same as `AUTH_URL` but exposed to the browser (prefix `NEXT_PUBLIC_`) |
| `TURSO_DATABASE_URL` | Prod only | `libsql://<name>.turso.io` — omit to use local `file:local.db` |
| `TURSO_AUTH_TOKEN` | Prod only | JWT auth token issued by Turso dashboard |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth Client ID — Google sign-in disabled if missing |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth Client Secret |
| `SMTP_HOST` | Yes (email) | SMTP server hostname. Currently `smtp.gmail.com` |
| `SMTP_PORT` | Yes (email) | SMTP port. `587` for STARTTLS, `465` for SSL |
| `SMTP_USER` | Yes (email) | Gmail address used as the sending account |
| `SMTP_PASSWORD` | Yes (email) | Gmail **App Password** (not the account password). Spaces in the 16-char code must be removed |
| `SMTP_FROM` | Yes (email) | Display name + address for outgoing mail, e.g. `"Lumiere Saloon <user@gmail.com>"` |

### Generating a Gmail App Password

1. Enable 2-Factor Authentication on the Gmail account
2. Go to Google Account → Security → 2-Step Verification → App Passwords
3. Generate a new app password for "Mail / Other"
4. Copy the 16-character code and set it as `SMTP_PASSWORD` (remove any spaces)

### Local `.env.local` Example

```bash
AUTH_SECRET=<run: openssl rand -base64 32>
AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Leave blank to use file:local.db
TURSO_DATABASE_URL=
TURSO_AUTH_TOKEN=

# Optional — omit to disable Google sign-in
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-gmail@gmail.com
SMTP_PASSWORD=yourapppassword
SMTP_FROM="Lumiere Saloon <your-gmail@gmail.com>"
```

---

## 13. Local Development Setup

### Prerequisites

- Node.js 20+
- pnpm 9+

### Steps

```bash
# 1. Clone and install
git clone <repo-url>
cd saloon-booking-nextjs
pnpm install

# 2. Configure environment
cp .env.example .env.local
# Edit .env.local with your values (see section 12)
# Minimum required: AUTH_SECRET, AUTH_URL, NEXT_PUBLIC_APP_URL
# For email features: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM

# 3. Set up the local database (creates file:local.db)
pnpm db:migrate

# 4. Seed sample data
pnpm seed
# Seeds: admin user, service categories, services, stylists,
#        stylist<>service mappings, coupons, membership plans

# 5. Start the development server
pnpm dev
# Open http://localhost:3000
```

### Seeded Admin Account

| Field | Value |
|---|---|
| Email | `admin@luxe.in` |
| Password | `Admin@123` |
| Role | `admin` |

### Database Management

```bash
pnpm db:generate   # Generate a new versioned migration from schema changes
pnpm db:migrate    # Apply pending migrations (dev and prod)
pnpm db:studio     # Open Drizzle Studio GUI at http://localhost:4983
pnpm db:push       # Ad-hoc schema sync, no migration file (local prototyping only — never run against prod)
```

### Build & Type Check

```bash
pnpm build         # Production build
pnpm start         # Start production server
```

---

## 14. Deployment Notes

### Vercel

1. Import the repository into Vercel
2. Set all environment variables in the Vercel dashboard (Settings → Environment Variables)
3. `AUTH_URL` and `NEXT_PUBLIC_APP_URL` must be set to the production domain, e.g. `https://yourdomain.com`
4. `pnpm build` is the default build command; output directory is `.next`
5. No special Next.js config is needed — the app uses the default Node.js runtime

### Turso (Production Database)

1. Create a Turso account at [turso.tech](https://turso.tech)
2. Create a new database: `turso db create lumiere-atelier`
3. Get the URL: `turso db show lumiere-atelier --url`
4. Generate an auth token: `turso db tokens create lumiere-atelier`
5. Set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in Vercel environment variables
6. Run migrations against the production database:
   ```bash
   TURSO_DATABASE_URL=<prod-url> TURSO_AUTH_TOKEN=<prod-token> pnpm db:migrate
   pnpm seed  # Only on first deploy — seeds admin user and sample data
   ```
   Any future schema change must go through `pnpm db:generate` (creates a new file under `drizzle/`,
   committed to git) followed by `pnpm db:migrate` against each target database. Never run `db:push`
   against production — it has no migration history and can silently drop/recreate columns on ambiguous diffs.

### Google OAuth (Production)

1. Create OAuth credentials in Google Cloud Console
2. Add the production URL as an authorized redirect URI:
   `https://yourdomain.com/api/auth/callback/google`
3. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in Vercel

### Gmail SMTP (Production)

- Use a dedicated Gmail account for transactional email
- Enable 2FA and generate an App Password
- Set `SMTP_*` variables in Vercel environment
- Remove diagnostic `console.log` calls from `lib/mailer.ts` before production

---

## 15. Testing Summary

There is no automated test suite in the repository. The following areas have been manually verified during development:

### Authentication

| Test | Result |
|---|---|
| Register with new email | Passes — user created, bcrypt hash stored |
| Register with duplicate email | Passes — returns `409 Conflict` |
| Login with correct credentials | Passes — JWT issued, `role` hydrated |
| Login with wrong password | Passes — returns `401` |
| Session persists across page navigation | Passes |
| Admin-only routes blocked for `role: 'user'` | Passes (both client guard and API re-check) |

### Booking Flow

| Test | Result |
|---|---|
| Complete 6-step wizard as guest | Passes — booking created, ref returned |
| Complete 6-step wizard as logged-in user | Passes — `userId` attached to booking |
| Apply valid coupon code | Passes — discount computed and applied |
| Apply invalid coupon code | Passes — error toast shown |
| Pre-fill profile data in Details step | Passes — name/phone/email populated from session |

### Admin Bookings

| Test | Result |
|---|---|
| View all bookings | Passes |
| Filter by status | Passes |
| Update booking status to `completed` | Passes |
| Update payment status to `paid` | Passes |

### Services CRUD

| Test | Result |
|---|---|
| Create new service | Passes |
| Edit existing service (name, price, category) | Passes — category bug was fixed (see section 17) |
| Delete service | Passes |
| Toggle `isActive` | Passes |

### Users Management

| Test | Result |
|---|---|
| View all users | Passes |
| Promote user to admin | Passes |
| Demote admin to user | Passes |
| Self-demotion attempt | Passes — blocked with `400 "Cannot demote yourself"` |

### Notifications — Email Sending

| Test | Result |
|---|---|
| Send email to a registered user | Passes — SMTP verified, email delivered |
| Send email to an unregistered address | Passes — email sent regardless |
| Select `push` channel only | Handled — API returns `400` with explanation |
| Missing required fields | Passes — `400` with field list |
| Invalid email address format | Passes — `400 "Invalid email address"` |

---

## 16. Known Issues

| # | Issue | Area | Impact |
|---|---|---|---|
| 1 | Booking reference uses `Math.random()` (non-cryptographic); collision risk at scale (~1.6M combos) | Booking | Low (dev/staging), Medium (production) |
| 2 | No real-time slot availability check — concurrent bookings for the same stylist/time/date are allowed | Booking | High |
| 3 | Booking wizard state lost on page refresh | Booking | Medium UX |
| 4 | Only the first selected service's ID is stored in `bookings.service_id` — multi-service bookings are not fully persisted | Booking | Medium |
| 5 | No user-facing cancellation or rescheduling UI | Booking | Medium UX |
| 6 | Admin notification history always returns `[]` — no history table implemented | Notifications | Low |
| 7 | Push notification channel is presented in UI but not implemented server-side | Notifications | Low |
| 8 | Loyalty points are never awarded — no code path credits `loyaltyTransactions` on booking | Loyalty | Medium |
| 9 | Diagnostic SMTP `console.log` calls remain in `lib/mailer.ts` — may expose config details in server logs | Security / Ops | Low |
| 10 | Email contact address inconsistency: footer shows `hello@luxesalon.in`, contact page shows `hello@lumiereatelier.in` | Content | Low |
| 11 | No rate limiting on public API endpoints (`/api/auth/register`, `/api/contact`, `/api/newsletter`) | Security | Medium |
| 12 | No pagination on admin tables — all rows loaded in memory | Performance | Low (dev), Medium (production) |
| 13 | No input sanitisation beyond Zod validation — potential XSS in rendered HTML fields | Security | Medium |
| 14 | Razorpay fields exist in schema but no payment integration code | Payment | Blocked feature |

---

## 17. Fixes Applied

The following bugs and issues were identified and resolved during the development / stabilisation phase:

### Auth.js JWT Fix

**Problem:** Auth.js v5 beta with `strategy: 'jwt'` requires the Drizzle adapter tables to be passed explicitly. Using the adapter alone without setting the session strategy resulted in the adapter attempting to create database sessions, throwing runtime errors.

**Fix:** Added `session: { strategy: 'jwt' }` explicitly in `NextAuth({ ... })` config in `lib/auth.ts`. The `DrizzleAdapter` is retained for OAuth account linking but database sessions are bypassed.

---

### Gallery Client Component Fix

**Problem:** `app/gallery/page.tsx` used browser-only APIs (scroll, IntersectionObserver) at the top level, causing a server-side rendering error: *"document is not defined"*.

**Fix:** Added `'use client'` directive to `app/gallery/page.tsx` to ensure it only renders in the browser.

---

### Bookings API Fix

**Problem:** The bookings API response did not include joined `service` and `stylist` data, causing the admin bookings table to display blank service/stylist columns.

**Fix:** Updated `GET /api/admin/bookings` to perform Drizzle joins on `services` and `stylists` tables, returning the full denormalized booking row expected by the frontend.

---

### Services Category Bug Fix

**Problem:** Editing a service in the admin panel and changing its category did not persist — the `categoryId` field was not included in the PATCH body schema.

**Fix:** Added `categoryId` to the allowed update fields in `PATCH /api/admin/services/[id]`.

---

### Users Self-Demotion Protection

**Problem:** An admin could accidentally demote their own account to `'user'`, immediately losing admin access with no recovery path (if they were the only admin).

**Fix:** Added a guard in `PATCH /api/admin/users/[id]`:
```typescript
if (id === session.user.id && body.role === 'user') {
  return NextResponse.json({ error: 'Cannot demote yourself' }, { status: 400 });
}
```

---

### SMTP / Nodemailer Integration

**Problem:** The admin notification endpoint was originally a placeholder that only called `console.log`. The Gmail SMTP integration was added and required diagnosing a `535 Authentication Failed` error.

**Fix:**
- Created `lib/mailer.ts` with a `sendEmail()` function using Nodemailer's `createTransport()`
- Wired `sendEmail()` into `POST /api/admin/notifications`
- Resolved authentication error by:
  - Enabling 2FA on the sending Gmail account
  - Generating a 16-character **App Password** (Gmail OAuth not used)
  - Confirming `secure: false` with `port: 587` for STARTTLS
- Added temporary `transporter.verify()` diagnostic logging (to be cleaned up before production)

---

## 18. Future Improvements

The following improvements are recommended for production readiness and feature completeness:

### High Priority

| Item | Description |
|---|---|
| Slot availability check | Query `bookings` table before accepting a new booking to prevent double-booking the same stylist at the same time |
| Loyalty points award | Implement logic in `POST /api/bookings` to insert a `loyalty_transactions` row and increment `users.loyalty_points` after confirmed booking |
| Booking reference | Replace `Math.random()` with `crypto.randomBytes()` or a short-ID library to prevent collisions |
| Remove SMTP diagnostics | Clean up `console.log` calls in `lib/mailer.ts` before production deployment |
| Rate limiting | Add rate limiting to public endpoints using `next-rate-limit` or Vercel Edge middleware |

### Medium Priority

| Item | Description |
|---|---|
| Multi-service booking persistence | Store all selected service IDs in a `bookings_services` junction table instead of only the first service |
| User cancellation UI | Allow authenticated users to cancel upcoming bookings from the Profile → My Bookings tab |
| Booking confirmation email | Trigger `sendEmail()` from `POST /api/bookings` with booking details and reference |
| Reminder emails | Implement a scheduled job (Vercel Cron or external) to send reminders 24h before booking and set `bookings.reminder_sent = true` |
| Notification history table | Add a `notification_log` table; write a row on each send; expose via `GET /api/admin/notifications` |
| Admin pagination | Add cursor-based or page-number pagination to all admin list endpoints |
| Push notifications | Implement Web Push using the `push_subscription` field already on the `users` table |

### Low Priority / Future Features

| Item | Description |
|---|---|
| Razorpay payment integration | Implement order creation and webhook verification using existing schema fields |
| Password reset flow | Add "Forgot Password" with secure token-based reset email |
| Reviews system | Connect the `reviews` table to booking completion; add admin moderation UI |
| Blog | Use the `blog_posts` table; add admin editor and public blog listing |
| Image uploads | Add file upload endpoint for service images, gallery, and reference images |
| Waitlist | Implement waitlist queue and slot-available notifications |
| Gift voucher purchase | Add Razorpay-based voucher purchase and redemption at checkout |
| Analytics | Replace static stats with charts using the existing Recharts dependency |
| E2E tests | Add Playwright test suite for critical paths: auth, booking flow, admin CRUD |

---

*Documentation generated from source code at commit `d0c9f05`. Keep this file updated as the codebase evolves.*
