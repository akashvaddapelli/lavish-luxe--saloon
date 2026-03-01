
-- Drop the restrictive INSERT policy that blocks anonymous bookings
DROP POLICY IF EXISTS "own_bookings_insert" ON public.bookings;

-- Create a permissive INSERT policy that allows:
-- 1. Authenticated users inserting with their own user_id
-- 2. Anonymous bookings where user_id is null
CREATE POLICY "allow_booking_insert" ON public.bookings
FOR INSERT
WITH CHECK (
  (auth.uid() IS NOT NULL AND auth.uid() = user_id)
  OR
  (auth.uid() IS NULL AND user_id IS NULL)
);
