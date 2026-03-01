
-- Drop ALL existing insert policies on bookings
DROP POLICY IF EXISTS "own_bookings_insert" ON public.bookings;
DROP POLICY IF EXISTS "allow_booking_insert" ON public.bookings;

-- Create a single PERMISSIVE insert policy for public role
CREATE POLICY "allow_booking_insert"
ON public.bookings
AS PERMISSIVE
FOR INSERT
TO public
WITH CHECK (true);
