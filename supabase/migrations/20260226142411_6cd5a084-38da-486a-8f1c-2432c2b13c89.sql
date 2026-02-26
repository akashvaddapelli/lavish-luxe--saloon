
-- Fix function search paths
ALTER FUNCTION public.generate_booking_ref() SET search_path = public;
ALTER FUNCTION public.update_updated_at() SET search_path = public;

-- The permissive RLS on contact_messages and newsletter_subscribers INSERT is intentional for public forms.
-- No changes needed there.

-- ═══ SEED DATA ═══
INSERT INTO public.service_categories (name, slug, icon, description, sort_order) VALUES
('Hair', 'hair', '✂️', 'Expert cuts, colors, treatments & styling', 1),
('Skin & Face', 'skin', '🧴', 'Facials, cleanup, tan removal & glow treatments', 2),
('Nails', 'nails', '💅', 'Manicure, pedicure, gel nails & nail art', 3),
('Makeup', 'makeup', '💄', 'Party, bridal, airbrush & editorial makeup', 4),
('Men''s Grooming', 'mens', '🪒', 'Haircuts, beard sculpting, shave & more', 5),
('Kids', 'kids', '👶', 'Gentle haircuts and styling for children', 6),
('Bridal', 'bridal', '💍', 'Complete bridal packages, trials & pre-bridal', 7),
('Spa & Wellness', 'spa', '💆', 'Massages, aromatherapy, steam & detox rituals', 8);

-- Hair Services
INSERT INTO public.services (category_id, name, price, duration_minutes, is_popular, sort_order) VALUES
((SELECT id FROM public.service_categories WHERE slug='hair'), 'Classic Cut', 299, 30, false, 1),
((SELECT id FROM public.service_categories WHERE slug='hair'), 'Blow Dry & Style', 399, 45, false, 2),
((SELECT id FROM public.service_categories WHERE slug='hair'), 'Hair Color', 999, 90, true, 3),
((SELECT id FROM public.service_categories WHERE slug='hair'), 'Highlights & Balayage', 1499, 120, true, 4),
((SELECT id FROM public.service_categories WHERE slug='hair'), 'Keratin Treatment', 2499, 180, false, 5),
((SELECT id FROM public.service_categories WHERE slug='hair'), 'Hair Spa', 799, 60, false, 6),
((SELECT id FROM public.service_categories WHERE slug='hair'), 'Hair Extensions', 3999, 240, false, 7);

-- Skin Services
INSERT INTO public.services (category_id, name, price, duration_minutes, is_popular, sort_order) VALUES
((SELECT id FROM public.service_categories WHERE slug='skin'), 'Classic Facial', 599, 45, true, 1),
((SELECT id FROM public.service_categories WHERE slug='skin'), 'Gold Facial', 999, 60, true, 2),
((SELECT id FROM public.service_categories WHERE slug='skin'), 'Clean Up', 399, 30, false, 3),
((SELECT id FROM public.service_categories WHERE slug='skin'), 'Tan Removal', 499, 40, false, 4),
((SELECT id FROM public.service_categories WHERE slug='skin'), 'Anti-Aging Treatment', 1499, 75, false, 5),
((SELECT id FROM public.service_categories WHERE slug='skin'), 'Chemical Peel', 1999, 60, false, 6);

-- Nails Services
INSERT INTO public.services (category_id, name, price, duration_minutes, is_popular, sort_order) VALUES
((SELECT id FROM public.service_categories WHERE slug='nails'), 'Classic Manicure', 299, 30, false, 1),
((SELECT id FROM public.service_categories WHERE slug='nails'), 'Classic Pedicure', 399, 40, false, 2),
((SELECT id FROM public.service_categories WHERE slug='nails'), 'Gel Nails', 799, 60, true, 3),
((SELECT id FROM public.service_categories WHERE slug='nails'), 'Nail Art', 599, 45, true, 4),
((SELECT id FROM public.service_categories WHERE slug='nails'), 'Spa Manicure', 499, 45, false, 5),
((SELECT id FROM public.service_categories WHERE slug='nails'), 'Spa Pedicure', 599, 50, false, 6);

-- Makeup Services
INSERT INTO public.services (category_id, name, price, duration_minutes, is_popular, sort_order) VALUES
((SELECT id FROM public.service_categories WHERE slug='makeup'), 'Party Makeup', 1499, 60, true, 1),
((SELECT id FROM public.service_categories WHERE slug='makeup'), 'HD Makeup', 2499, 90, true, 2),
((SELECT id FROM public.service_categories WHERE slug='makeup'), 'Airbrush Makeup', 3499, 90, false, 3),
((SELECT id FROM public.service_categories WHERE slug='makeup'), 'Engagement Makeup', 3999, 120, false, 4),
((SELECT id FROM public.service_categories WHERE slug='makeup'), 'Saree Draping', 499, 30, false, 5);

-- Mens Services
INSERT INTO public.services (category_id, name, price, duration_minutes, is_popular, sort_order) VALUES
((SELECT id FROM public.service_categories WHERE slug='mens'), 'Classic Haircut', 299, 30, true, 1),
((SELECT id FROM public.service_categories WHERE slug='mens'), 'Fade & Taper', 399, 45, true, 2),
((SELECT id FROM public.service_categories WHERE slug='mens'), 'Beard Sculpting', 199, 20, true, 3),
((SELECT id FROM public.service_categories WHERE slug='mens'), 'Full Beard Trim', 299, 30, false, 4),
((SELECT id FROM public.service_categories WHERE slug='mens'), 'Clean Shave', 249, 25, false, 5),
((SELECT id FROM public.service_categories WHERE slug='mens'), 'Hot Towel Shave', 399, 40, true, 6),
((SELECT id FROM public.service_categories WHERE slug='mens'), 'Royal Shave', 499, 60, false, 7),
((SELECT id FROM public.service_categories WHERE slug='mens'), 'Men''s Facial', 499, 45, false, 8),
((SELECT id FROM public.service_categories WHERE slug='mens'), 'Head Massage', 299, 30, true, 9),
((SELECT id FROM public.service_categories WHERE slug='mens'), 'Detan Treatment', 399, 40, false, 10),
((SELECT id FROM public.service_categories WHERE slug='mens'), 'Men''s Manicure', 199, 25, false, 11);

-- Kids Services
INSERT INTO public.services (category_id, name, price, duration_minutes, is_popular, sort_order) VALUES
((SELECT id FROM public.service_categories WHERE slug='kids'), 'Kids Haircut', 199, 20, true, 1),
((SELECT id FROM public.service_categories WHERE slug='kids'), 'Kids Hair Styling', 299, 30, false, 2),
((SELECT id FROM public.service_categories WHERE slug='kids'), 'Kids Spa Package', 499, 40, false, 3),
((SELECT id FROM public.service_categories WHERE slug='kids'), 'First Haircut Ceremony', 799, 45, false, 4);

-- Bridal Services
INSERT INTO public.services (category_id, name, price, duration_minutes, is_popular, sort_order) VALUES
((SELECT id FROM public.service_categories WHERE slug='bridal'), 'Bridal Makeup', 9999, 180, true, 1),
((SELECT id FROM public.service_categories WHERE slug='bridal'), 'Bridal Trial', 3999, 120, false, 2),
((SELECT id FROM public.service_categories WHERE slug='bridal'), 'Pre-Bridal Package', 7999, 300, true, 3),
((SELECT id FROM public.service_categories WHERE slug='bridal'), 'Complete Bridal Package', 14999, 420, false, 4);

-- Spa Services
INSERT INTO public.services (category_id, name, price, duration_minutes, is_popular, sort_order) VALUES
((SELECT id FROM public.service_categories WHERE slug='spa'), 'Body Massage (30 min)', 399, 30, false, 1),
((SELECT id FROM public.service_categories WHERE slug='spa'), 'Body Massage (60 min)', 699, 60, true, 2),
((SELECT id FROM public.service_categories WHERE slug='spa'), 'Body Massage (90 min)', 999, 90, false, 3),
((SELECT id FROM public.service_categories WHERE slug='spa'), 'Aromatherapy (60 min)', 799, 60, false, 4),
((SELECT id FROM public.service_categories WHERE slug='spa'), 'Aromatherapy (90 min)', 1099, 90, false, 5),
((SELECT id FROM public.service_categories WHERE slug='spa'), 'Steam & Sauna (30 min)', 299, 30, false, 6),
((SELECT id FROM public.service_categories WHERE slug='spa'), 'Steam & Sauna (45 min)', 399, 45, false, 7),
((SELECT id FROM public.service_categories WHERE slug='spa'), 'Detox Body Wrap', 899, 60, false, 8),
((SELECT id FROM public.service_categories WHERE slug='spa'), 'Couple''s Package', 1799, 90, true, 9),
((SELECT id FROM public.service_categories WHERE slug='spa'), 'Ayurvedic Ritual (60)', 899, 60, false, 10),
((SELECT id FROM public.service_categories WHERE slug='spa'), 'Ayurvedic Ritual (90)', 1199, 90, false, 11);

-- Membership Plans
INSERT INTO public.membership_plans (name, slug, tier, price_monthly, price_annual, discount_pct, welcome_points, is_popular, benefits) VALUES
('Silver', 'silver', 'silver', 999, 9990, 10, 100, false, ARRAY['10% off all services','1 free haircut/month','Priority booking','100 welcome points','Birthday discount']),
('Gold', 'gold', 'gold', 1999, 19990, 20, 250, true, ARRAY['20% off all services','1 free facial/month','1 free haircut/month','Birthday free treatment','250 welcome points','Early offers access']),
('Platinum', 'platinum', 'platinum', 3999, 39990, 30, 500, false, ARRAY['30% off everything','Unlimited basic services','1 spa session/month','Personal stylist','Home visit available','500 welcome points','Priority concierge']);

-- Coupons
INSERT INTO public.coupons (code, discount_type, discount_value, min_order_value, valid_until) VALUES
('LUXE30', 'percent', 30, 500, NOW() + INTERVAL '30 days'),
('WELCOME10', 'percent', 10, 0, NOW() + INTERVAL '90 days'),
('FLAT200', 'flat', 200, 1000, NOW() + INTERVAL '30 days'),
('FIRSTLOOK', 'percent', 15, 0, NOW() + INTERVAL '60 days');

-- Stylists
INSERT INTO public.stylists (name, role, bio, specialities, experience_years, rating, total_reviews, is_stylist_of_month, sort_order) VALUES
('Priya Sharma', 'Senior Stylist', 'Award-winning colorist with 12+ years of experience in global hair trends.', ARRAY['Hair Color','Balayage','Bridal'], 12, 4.95, 342, true, 1),
('Rahul Verma', 'Master Barber', 'Specializing in precision fades, beard sculpting, and men''s grooming.', ARRAY['Fades','Beard','Men''s Grooming'], 8, 4.88, 256, false, 2),
('Ananya Patel', 'Skin Expert', 'Certified derma-aesthetician specializing in advanced skin treatments.', ARRAY['Facials','Chemical Peels','Anti-Aging'], 10, 4.92, 198, false, 3),
('Vikram Singh', 'Creative Director', 'International trained stylist bringing global trends to Indian salons.', ARRAY['Creative Cuts','Fashion Color','Editorial'], 15, 4.97, 421, false, 4),
('Meera Iyer', 'Bridal Specialist', 'Creating stunning bridal looks that blend tradition with modern elegance.', ARRAY['Bridal Makeup','HD Makeup','Saree Draping'], 9, 4.90, 178, false, 5),
('Arjun Reddy', 'Spa Therapist', 'Trained in Ayurvedic and Swedish massage techniques for holistic wellness.', ARRAY['Body Massage','Aromatherapy','Ayurvedic'], 7, 4.85, 145, false, 6);
