
-- Service Categories
CREATE TABLE public.service_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  icon TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  color_hex TEXT DEFAULT '#C9A84C',
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true
);

-- Services
CREATE TABLE public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.service_categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL DEFAULT '',
  description TEXT,
  price NUMERIC(8,2) NOT NULL,
  duration_minutes INTEGER NOT NULL,
  image_url TEXT,
  tags TEXT[],
  is_popular BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  email TEXT NOT NULL,
  avatar_url TEXT,
  membership_tier TEXT DEFAULT 'none' CHECK (membership_tier IN ('none','silver','gold','platinum')),
  membership_expiry TIMESTAMPTZ,
  loyalty_points INTEGER DEFAULT 0,
  total_spent NUMERIC(10,2) DEFAULT 0,
  referral_code TEXT UNIQUE,
  referred_by UUID REFERENCES public.profiles(id),
  birthday DATE,
  notification_sms BOOLEAN DEFAULT true,
  notification_email BOOLEAN DEFAULT true,
  notification_push BOOLEAN DEFAULT true,
  default_location TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Stylists
CREATE TABLE public.stylists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  bio TEXT,
  specialities TEXT[],
  languages_spoken TEXT[] DEFAULT ARRAY['English','Hindi'],
  avatar_url TEXT,
  portfolio_images TEXT[],
  instagram_url TEXT,
  rating NUMERIC(3,2) DEFAULT 5.0,
  total_reviews INTEGER DEFAULT 0,
  experience_years INTEGER DEFAULT 1,
  is_stylist_of_month BOOLEAN DEFAULT false,
  certifications TEXT[],
  is_available BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Stylist-Service mapping
CREATE TABLE public.stylist_service_map (
  stylist_id UUID REFERENCES public.stylists(id) ON DELETE CASCADE,
  service_id UUID REFERENCES public.services(id) ON DELETE CASCADE,
  PRIMARY KEY (stylist_id, service_id)
);

-- Stylist availability
CREATE TABLE public.stylist_availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stylist_id UUID NOT NULL REFERENCES public.stylists(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time TIME NOT NULL DEFAULT '09:00',
  end_time TIME NOT NULL DEFAULT '20:00',
  slot_duration_mins INTEGER DEFAULT 30,
  is_active BOOLEAN DEFAULT true
);

-- Bookings
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_ref TEXT UNIQUE NOT NULL DEFAULT '',
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  service_id UUID REFERENCES public.services(id),
  stylist_id UUID REFERENCES public.stylists(id),
  booking_date DATE NOT NULL,
  booking_time TIME NOT NULL,
  duration_minutes INTEGER NOT NULL,
  status TEXT DEFAULT 'confirmed' CHECK (status IN ('pending','confirmed','in_progress','completed','cancelled','no_show','rescheduled')),
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending','paid','refunded','pay_at_salon')),
  payment_method TEXT,
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  amount NUMERIC(8,2) NOT NULL,
  discount_amount NUMERIC(8,2) DEFAULT 0,
  coupon_code TEXT,
  loyalty_points_earned INTEGER DEFAULT 0,
  loyalty_points_used INTEGER DEFAULT 0,
  special_requests TEXT,
  reference_image_url TEXT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  reminder_sent BOOLEAN DEFAULT false,
  rescheduled_from UUID REFERENCES public.bookings(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Membership Plans
CREATE TABLE public.membership_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('silver','gold','platinum')),
  price_monthly NUMERIC(8,2) NOT NULL,
  price_annual NUMERIC(8,2),
  discount_pct INTEGER NOT NULL,
  welcome_points INTEGER NOT NULL,
  free_services JSONB,
  benefits TEXT[],
  is_popular BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true
);

-- User Memberships
CREATE TABLE public.user_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES public.membership_plans(id),
  billing_cycle TEXT DEFAULT 'monthly' CHECK (billing_cycle IN ('monthly','annual')),
  started_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active','expired','cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Loyalty Transactions
CREATE TABLE public.loyalty_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  points INTEGER NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('earned','redeemed','referral','birthday','welcome','expired','package')),
  description TEXT,
  booking_id UUID REFERENCES public.bookings(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reviews
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  booking_id UUID REFERENCES public.bookings(id),
  stylist_id UUID REFERENCES public.stylists(id),
  service_id UUID REFERENCES public.services(id),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_text TEXT,
  review_images TEXT[],
  helpful_count INTEGER DEFAULT 0,
  is_approved BOOLEAN DEFAULT true,
  is_verified BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Gallery
CREATE TABLE public.gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT,
  image_url TEXT NOT NULL,
  before_image_url TEXT,
  category TEXT NOT NULL CHECK (category IN ('hair','skin','nails','bridal','spa','mens','kids','before_after')),
  service_id UUID REFERENCES public.services(id),
  stylist_id UUID REFERENCES public.stylists(id),
  is_featured BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Blog Posts
CREATE TABLE public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  excerpt TEXT,
  content TEXT,
  cover_image_url TEXT,
  category TEXT,
  author_name TEXT DEFAULT 'LUXE Team',
  tags TEXT[],
  is_published BOOLEAN DEFAULT false,
  published_at TIMESTAMPTZ,
  read_time_mins INTEGER DEFAULT 3,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Coupons
CREATE TABLE public.coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percent','flat')),
  discount_value NUMERIC(8,2) NOT NULL,
  min_order_value NUMERIC(8,2) DEFAULT 0,
  max_discount NUMERIC(8,2),
  max_uses INTEGER,
  used_count INTEGER DEFAULT 0,
  valid_from TIMESTAMPTZ DEFAULT NOW(),
  valid_until TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true
);

-- Contact Messages
CREATE TABLE public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT,
  message TEXT NOT NULL,
  attachment_url TEXT,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Newsletter Subscribers
CREATE TABLE public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  first_name TEXT,
  is_active BOOLEAN DEFAULT true,
  discount_sent BOOLEAN DEFAULT false,
  subscribed_at TIMESTAMPTZ DEFAULT NOW()
);

-- ═══ ENABLE RLS ON ALL TABLES ═══
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loyalty_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stylists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stylist_service_map ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stylist_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

-- ═══ RLS POLICIES ═══
-- User-scoped
CREATE POLICY "own_profile_read" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "own_profile_update" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "own_bookings_read" ON public.bookings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_bookings_insert" ON public.bookings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own_bookings_update" ON public.bookings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "own_loyalty" ON public.loyalty_transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_membership" ON public.user_memberships FOR SELECT USING (auth.uid() = user_id);

-- Public read-only
CREATE POLICY "public_categories" ON public.service_categories FOR SELECT USING (is_active = true);
CREATE POLICY "public_services" ON public.services FOR SELECT USING (is_active = true);
CREATE POLICY "public_stylists" ON public.stylists FOR SELECT USING (is_available = true);
CREATE POLICY "public_stylist_map" ON public.stylist_service_map FOR SELECT USING (true);
CREATE POLICY "public_stylist_avail" ON public.stylist_availability FOR SELECT USING (is_active = true);
CREATE POLICY "public_gallery" ON public.gallery FOR SELECT USING (true);
CREATE POLICY "public_reviews_read" ON public.reviews FOR SELECT USING (is_approved = true);
CREATE POLICY "user_insert_review" ON public.reviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "public_blog" ON public.blog_posts FOR SELECT USING (is_published = true);
CREATE POLICY "public_plans" ON public.membership_plans FOR SELECT USING (is_active = true);
CREATE POLICY "public_coupons" ON public.coupons FOR SELECT USING (is_active = true);
CREATE POLICY "public_contact_insert" ON public.contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "public_newsletter_insert" ON public.newsletter_subscribers FOR INSERT WITH CHECK (true);

-- ═══ FUNCTIONS & TRIGGERS ═══
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, referral_code)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Guest'),
    NEW.email,
    UPPER(SUBSTRING(MD5(NEW.id::TEXT) FROM 1 FOR 8))
  );
  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.generate_booking_ref()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.booking_ref = 'LUXE-' || UPPER(SUBSTRING(MD5(gen_random_uuid()::TEXT) FROM 1 FOR 8));
  RETURN NEW;
END; $$;

CREATE TRIGGER set_booking_ref
  BEFORE INSERT ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.generate_booking_ref();

CREATE OR REPLACE FUNCTION public.credit_loyalty_on_complete()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE pts INTEGER;
BEGIN
  IF NEW.status = 'completed' AND OLD.status != 'completed' AND NEW.user_id IS NOT NULL THEN
    pts := FLOOR((NEW.amount - NEW.discount_amount) / 10);
    UPDATE public.profiles SET
      loyalty_points = loyalty_points + pts,
      total_spent = total_spent + (NEW.amount - NEW.discount_amount),
      updated_at = NOW()
    WHERE id = NEW.user_id;
    INSERT INTO public.loyalty_transactions (user_id, points, type, description, booking_id)
    VALUES (NEW.user_id, pts, 'earned', 'Earned from booking ' || NEW.booking_ref, NEW.id);
    UPDATE public.bookings SET loyalty_points_earned = pts WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER after_booking_complete
  AFTER UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.credit_loyalty_on_complete();

CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END; $$;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER bookings_updated_at BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
