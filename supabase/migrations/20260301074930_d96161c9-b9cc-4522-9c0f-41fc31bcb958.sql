-- Ensure only one insert policy exists and that booking inserts are allowed for both
-- authenticated and anonymous users (public role).
DROP POLICY IF EXISTS "own_bookings_insert" ON public.bookings;
DROP POLICY IF EXISTS "allow_booking_insert" ON public.bookings;

CREATE POLICY "allow_booking_insert"
ON public.bookings
AS PERMISSIVE
FOR INSERT
TO public
WITH CHECK (true);