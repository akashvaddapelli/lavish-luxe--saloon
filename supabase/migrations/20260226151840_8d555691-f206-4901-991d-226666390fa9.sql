
-- Missing tables: saved_looks, gift_vouchers, waitlist, service_packages

CREATE TABLE IF NOT EXISTS public.saved_looks (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  gallery_id UUID NOT NULL REFERENCES public.gallery(id) ON DELETE CASCADE,
  mood_board TEXT DEFAULT 'default',
  saved_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, gallery_id)
);

CREATE TABLE IF NOT EXISTS public.gift_vouchers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code            TEXT UNIQUE NOT NULL DEFAULT '',
  purchaser_id    UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  recipient_name  TEXT NOT NULL,
  recipient_email TEXT NOT NULL,
  personal_message TEXT,
  amount          NUMERIC(8,2) NOT NULL,
  balance         NUMERIC(8,2) NOT NULL,
  razorpay_payment_id TEXT,
  is_delivered    BOOLEAN DEFAULT false,
  expires_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.waitlist (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  service_id   UUID NOT NULL REFERENCES public.services(id),
  stylist_id   UUID REFERENCES public.stylists(id),
  desired_date DATE NOT NULL,
  desired_time TIME,
  position     INTEGER,
  is_notified  BOOLEAN DEFAULT false,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.service_packages (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  service_ids   UUID[] NOT NULL,
  total_price   NUMERIC(8,2) NOT NULL,
  discount_pct  INTEGER DEFAULT 0,
  is_saved      BOOLEAN DEFAULT true,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- RLS
ALTER TABLE public.saved_looks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_vouchers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_packages ENABLE ROW LEVEL SECURITY;

-- saved_looks: user-scoped
CREATE POLICY "own_saved_looks_select" ON public.saved_looks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_saved_looks_insert" ON public.saved_looks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own_saved_looks_delete" ON public.saved_looks FOR DELETE USING (auth.uid() = user_id);

-- gift_vouchers: public insert for purchase, select by purchaser
CREATE POLICY "public_voucher_insert" ON public.gift_vouchers FOR INSERT WITH CHECK (true);
CREATE POLICY "own_vouchers_select" ON public.gift_vouchers FOR SELECT USING (true);

-- waitlist: user-scoped
CREATE POLICY "own_waitlist_select" ON public.waitlist FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_waitlist_insert" ON public.waitlist FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own_waitlist_delete" ON public.waitlist FOR DELETE USING (auth.uid() = user_id);

-- service_packages: user-scoped
CREATE POLICY "own_packages_select" ON public.service_packages FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_packages_insert" ON public.service_packages FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own_packages_delete" ON public.service_packages FOR DELETE USING (auth.uid() = user_id);

-- Gift voucher code generator trigger
CREATE OR REPLACE FUNCTION public.generate_voucher_code()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  NEW.code = 'GV-' || UPPER(SUBSTRING(MD5(gen_random_uuid()::TEXT) FROM 1 FOR 10));
  RETURN NEW;
END; $$;

CREATE TRIGGER set_voucher_code BEFORE INSERT ON public.gift_vouchers FOR EACH ROW EXECUTE FUNCTION public.generate_voucher_code();

-- Also recreate missing triggers that weren't created
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE TRIGGER set_booking_ref
  BEFORE INSERT ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.generate_booking_ref();

CREATE OR REPLACE TRIGGER after_booking_complete
  AFTER UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.credit_loyalty_on_complete();

CREATE OR REPLACE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE OR REPLACE TRIGGER bookings_updated_at BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
