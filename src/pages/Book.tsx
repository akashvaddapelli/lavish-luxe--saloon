import { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/layout/Layout';
import FooterSection from '@/components/home/FooterSection';
import FadeUp from '@/components/ui/FadeUp';
import ServiceBreadcrumb from '@/components/ui/ServiceBreadcrumb';
import { Calendar } from '@/components/ui/calendar';
import dayjs from 'dayjs';
import { cn } from '@/lib/utils';
import { Clock, CalendarDays, CheckCircle, Calendar as CalendarIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const revealVariants = {
  hidden: { opacity: 0, y: 24, height: 0 },
  visible: { opacity: 1, y: 0, height: 'auto', transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, y: 12, height: 0, transition: { duration: 0.25 } },
};

export default function BookPage() {
  const [searchParams] = useSearchParams();
  const serviceName = searchParams.get('service') || '';

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingRef, setBookingRef] = useState('');
  const [isConfirmed, setIsConfirmed] = useState(false);

  const timeRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);

  // Find service from DB
  const { data: dbService } = useQuery({
    queryKey: ['book-service', serviceName],
    queryFn: async () => {
      if (!serviceName) return null;
      const { data } = await supabase
        .from('services')
        .select('*')
        .ilike('name', `%${serviceName}%`)
        .maybeSingle();
      return data;
    },
    enabled: !!serviceName,
  });

  // Fallback service info
  const serviceInfo = useMemo(() => {
    if (dbService) return { name: dbService.name, price: dbService.price, duration: dbService.duration_minutes, id: dbService.id };
    const lookup: Record<string, { price: number; duration: number }> = {
      'Classic Haircut': { price: 799, duration: 45 },
      'Premium Hair Spa': { price: 1499, duration: 60 },
      'Hydrafacial Glow': { price: 2499, duration: 60 },
      'Gold Facial': { price: 1999, duration: 50 },
      'Classic Manicure': { price: 699, duration: 35 },
      'Gel Extension': { price: 1799, duration: 60 },
      'HD Makeup': { price: 3499, duration: 60 },
      'Party Glam': { price: 2799, duration: 50 },
      'Classic Cut': { price: 499, duration: 30 },
      'Fade + Styling': { price: 699, duration: 45 },
      'Beard Sculpt': { price: 499, duration: 25 },
      'Hot Towel Shave': { price: 699, duration: 35 },
      'Deep Clean Facial': { price: 1199, duration: 45 },
      'Anti-Aging Facial': { price: 1799, duration: 50 },
      'Express Grooming': { price: 399, duration: 20 },
      'Deluxe Grooming': { price: 1499, duration: 75 },
      'Kids Trim': { price: 299, duration: 20 },
      'Kids Styling Cut': { price: 399, duration: 30 },
      'Kids Styling': { price: 499, duration: 25 },
      'Party Ready': { price: 599, duration: 30 },
    };
    const match = lookup[serviceName];
    return { name: serviceName, price: match?.price || 0, duration: match?.duration || 30, id: dbService?.id || null };
  }, [serviceName, dbService]);

  // Time slots
  const timeSlots = useMemo(() => {
    const slots: string[] = [];
    const hours = [9, 10, 11, 14, 15, 16, 17, 18];
    for (const h of hours) {
      const endMinutes = h * 60 + serviceInfo.duration;
      if (endMinutes <= 20 * 60) {
        const ampm = h >= 12 ? 'PM' : 'AM';
        const display = h > 12 ? h - 12 : h;
        slots.push(`${display.toString().padStart(2, '0')}:00 ${ampm}`);
      }
    }
    return slots;
  }, [serviceInfo.duration]);

  const today = dayjs().startOf('day').toDate();

  const canConfirm = !!selectedDate && !!selectedTime && !!customerName.trim() && !!customerPhone.trim();

  // Scroll into view when steps reveal
  useEffect(() => {
    if (selectedDate && timeRef.current) {
      setTimeout(() => timeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
    }
  }, [selectedDate]);

  useEffect(() => {
    if (selectedTime && detailsRef.current) {
      setTimeout(() => detailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
    }
  }, [selectedTime]);

  const handleSubmit = async () => {
    if (isSubmitting || !canConfirm || !selectedDate) return;
    setIsSubmitting(true);

    try {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData?.user?.id || null;

      // Convert display time to 24h for DB
      const timeParts = selectedTime!.match(/(\d+):(\d+)\s*(AM|PM)/i);
      let hour24 = parseInt(timeParts?.[1] || '0');
      const mins = timeParts?.[2] || '00';
      const period = timeParts?.[3]?.toUpperCase();
      if (period === 'PM' && hour24 < 12) hour24 += 12;
      if (period === 'AM' && hour24 === 12) hour24 = 0;
      const time24 = `${hour24.toString().padStart(2, '0')}:${mins}`;

      const insertPayload = {
        user_id: userId,
        service_id: serviceInfo.id || null,
        stylist_id: null,
        booking_date: dayjs(selectedDate).format('YYYY-MM-DD'),
        booking_time: time24,
        duration_minutes: serviceInfo.duration,
        amount: serviceInfo.price,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: customerEmail || null,
        special_requests: null,
        status: 'confirmed',
        payment_status: 'pay_at_salon',
      };

      console.log('Insert payload:', insertPayload);

      const { data, error } = await supabase
        .from('bookings')
        .insert([insertPayload])
        .select('booking_ref')
        .single();

      if (error) {
        console.log('Insert error:', error);
        toast.error(error.message || 'Failed to book. Please try again.');
      } else {
        console.log('Booking created:', data);
        setBookingRef(data?.booking_ref || 'LUXE-0000');
        toast.success('Booking confirmed!');
        setIsConfirmed(true);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong.';
      console.log('Insert error:', err);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Confirmation view
  if (isConfirmed && selectedDate) {
    const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`LUMIÈRE - ${serviceInfo.name}`)}&dates=${dayjs(selectedDate).format('YYYYMMDD')}&details=${encodeURIComponent(`Booking Ref: ${bookingRef}\nService: ${serviceInfo.name}`)}`;

    return (
      <Layout>
        <div className="pt-24 md:pt-32 pb-32 px-4 max-w-[560px] mx-auto min-h-screen">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.4 }}
              className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ backgroundColor: 'var(--success)', border: '2px solid var(--sage)' }}
            >
              <CheckCircle size={36} style={{ color: 'var(--success-text)' }} />
            </motion.div>

            <h2 className="font-headline text-3xl mb-2" style={{ color: 'var(--ink-dark)', fontWeight: 600, letterSpacing: '0.04em' }}>
              Booking Confirmed
            </h2>
            <p className="font-body text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>
              Thank you, {customerName}
            </p>
            <p className="font-body text-xs uppercase tracking-widest mb-8" style={{ color: 'var(--text-muted)' }}>
              Ref: {bookingRef}
            </p>

            <div
              className="p-6 mb-8 text-left space-y-4"
              style={{ backgroundColor: 'var(--bg-card)', borderRadius: 24, boxShadow: 'var(--shadow-card)' }}
            >
              <div className="flex items-center gap-3">
                <CalendarIcon size={16} style={{ color: 'var(--text-muted)' }} />
                <div>
                  <span className="font-body text-sm block" style={{ color: 'var(--ink-dark)', fontWeight: 500 }}>
                    {dayjs(selectedDate).format('dddd, MMMM D')} at {selectedTime}
                  </span>
                  <span className="font-body text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {serviceInfo.name}
                  </span>
                </div>
              </div>
              <div className="flex justify-between pt-3 border-t" style={{ borderColor: 'var(--border-default)' }}>
                <span className="font-body text-sm" style={{ color: 'var(--text-secondary)' }}>Total</span>
                <span className="font-headline text-xl" style={{ color: 'var(--ink-dark)', fontWeight: 600 }}>
                  ₹{serviceInfo.price.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <a
                href={calendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full font-body text-sm py-3.5 rounded-full border flex items-center justify-center gap-2 min-h-[48px]"
                style={{ borderColor: 'var(--border-default)', color: 'var(--ink-dark)', fontWeight: 500 }}
              >
                <CalendarIcon size={16} /> Add to Calendar
              </a>
              <Link
                to="/"
                className="w-full font-body text-sm py-3.5 rounded-full flex items-center justify-center min-h-[48px]"
                style={{ backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)', fontWeight: 500 }}
              >
                Back to Home
              </Link>
            </div>
          </motion.div>
        </div>
        <FooterSection />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="pt-12 pb-20 md:pb-28">
        {/* Breadcrumb */}
        <div className="max-w-[560px] mx-auto px-6 mt-2">
          <ServiceBreadcrumb
            backLabel="Back to Service"
            backTo={serviceName ? `/services` : '/services'}
            items={[
              { label: 'Home', to: '/' },
              { label: 'Services', to: '/services' },
              { label: serviceInfo.name || 'Service', to: undefined },
              { label: 'Booking' },
            ]}
          />
        </div>

        {/* Service Header */}
        <div className="text-center px-6 mb-12 md:mb-16">
          <FadeUp>
            <span
              className="font-body uppercase block mb-3"
              style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.22em', color: 'var(--clay)' }}
            >
              Book Appointment
            </span>
            <h1
              className="font-headline mb-4"
              style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 600, color: 'var(--ink-dark)', letterSpacing: '0.04em' }}
            >
              {serviceInfo.name || 'Select a Service'}
            </h1>
            <div className="flex items-center justify-center gap-4">
              <span className="font-headline" style={{ fontSize: 24, fontWeight: 600, color: 'var(--clay)' }}>
                ₹{serviceInfo.price.toLocaleString('en-IN')}
              </span>
              <span
                className="font-body px-3 py-1 rounded-full"
                style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', background: 'var(--bg-input)' }}
              >
                {serviceInfo.duration} min
              </span>
            </div>
          </FadeUp>
        </div>

        <div className="max-w-[560px] mx-auto px-6 space-y-8">
          {/* Step 1: Select Date */}
          <FadeUp delay={0.05}>
            <div
              className="p-6 md:p-8"
              style={{ backgroundColor: 'var(--bg-card)', borderRadius: 24, boxShadow: 'var(--shadow-card)' }}
            >
              <div className="flex items-center gap-2 mb-5">
                <CalendarDays size={18} style={{ color: 'var(--clay)' }} />
                <h2 className="font-headline" style={{ fontSize: 20, fontWeight: 600, color: 'var(--ink-dark)', letterSpacing: '0.04em' }}>
                  Select Date
                </h2>
              </div>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(d) => {
                  setSelectedDate(d);
                  setSelectedTime(null);
                }}
                disabled={(date) => dayjs(date).isBefore(dayjs().startOf('day'))}
                className={cn("p-0 pointer-events-auto w-full")}
                classNames={{
                  months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
                  month: "space-y-4 w-full",
                  caption: "flex justify-center pt-1 relative items-center",
                  caption_label: "font-headline text-sm font-medium",
                  nav: "space-x-1 flex items-center",
                  nav_button: "h-8 w-8 bg-transparent p-0 opacity-50 hover:opacity-100 rounded-full inline-flex items-center justify-center",
                  nav_button_previous: "absolute left-1",
                  nav_button_next: "absolute right-1",
                  table: "w-full border-collapse",
                  head_row: "flex w-full",
                  head_cell: "font-body text-xs uppercase rounded-md w-full text-center py-2",
                  row: "flex w-full mt-1",
                  cell: "h-10 w-full text-center text-sm p-0 relative",
                  day: "h-10 w-10 mx-auto p-0 font-body text-sm rounded-xl hover:bg-[var(--bg-input)] transition-colors inline-flex items-center justify-center",
                  day_range_end: "day-range-end",
                  day_selected: "!bg-[var(--clay)] !text-white font-medium",
                  day_today: "border border-[var(--clay)] font-medium",
                  day_outside: "opacity-30",
                  day_disabled: "opacity-25 cursor-not-allowed",
                  day_hidden: "invisible",
                }}
              />
            </div>
          </FadeUp>

          {/* Step 2: Select Time — revealed after date */}
          <AnimatePresence>
            {selectedDate && (
              <motion.div
                ref={timeRef}
                key="time-step"
                variants={revealVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <div
                  className="p-6 md:p-8"
                  style={{ backgroundColor: 'var(--bg-card)', borderRadius: 24, boxShadow: 'var(--shadow-card)' }}
                >
                  <div className="flex items-center gap-2 mb-5">
                    <Clock size={18} style={{ color: 'var(--clay)' }} />
                    <h2 className="font-headline" style={{ fontSize: 20, fontWeight: 600, color: 'var(--ink-dark)', letterSpacing: '0.04em' }}>
                      Select Time
                    </h2>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {timeSlots.map(time => {
                      const isSelected = selectedTime === time;
                      return (
                        <button
                          key={time}
                          onClick={() => setSelectedTime(time)}
                          className="font-body text-sm py-3 rounded-2xl transition-all min-h-[48px]"
                          style={{
                            backgroundColor: isSelected ? 'var(--clay)' : 'transparent',
                            color: isSelected ? 'var(--text-on-clay)' : 'var(--ink-dark)',
                            border: `1.5px solid ${isSelected ? 'var(--clay)' : 'var(--border-default)'}`,
                            fontWeight: isSelected ? 600 : 400,
                          }}
                        >
                          {time}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Step 3: Your Details — revealed after time */}
          <AnimatePresence>
            {selectedDate && selectedTime && (
              <motion.div
                ref={detailsRef}
                key="details-step"
                variants={revealVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <div
                  className="p-6 md:p-8"
                  style={{ backgroundColor: 'var(--bg-card)', borderRadius: 24, boxShadow: 'var(--shadow-card)' }}
                >
                  <h2 className="font-headline mb-5" style={{ fontSize: 20, fontWeight: 600, color: 'var(--ink-dark)', letterSpacing: '0.04em' }}>
                    Your Details
                  </h2>
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={customerName}
                      onChange={e => setCustomerName(e.target.value)}
                      className="w-full font-body text-sm py-3.5 px-4 rounded-2xl outline-none transition-all"
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--ink-dark)',
                        border: '1.5px solid var(--border-default)',
                      }}
                    />
                    <input
                      type="tel"
                      placeholder="Phone Number"
                      value={customerPhone}
                      onChange={e => setCustomerPhone(e.target.value)}
                      className="w-full font-body text-sm py-3.5 px-4 rounded-2xl outline-none transition-all"
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--ink-dark)',
                        border: '1.5px solid var(--border-default)',
                      }}
                    />
                    <input
                      type="email"
                      placeholder="Email (optional)"
                      value={customerEmail}
                      onChange={e => setCustomerEmail(e.target.value)}
                      className="w-full font-body text-sm py-3.5 px-4 rounded-2xl outline-none transition-all"
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--ink-dark)',
                        border: '1.5px solid var(--border-default)',
                      }}
                    />
                  </div>
                </div>

                {/* Summary */}
                <div
                  className="p-6 md:p-8 mt-8"
                  style={{ backgroundColor: 'var(--bg-card)', borderRadius: 24, boxShadow: 'var(--shadow-card)' }}
                >
                  <h2 className="font-headline mb-5" style={{ fontSize: 20, fontWeight: 600, color: 'var(--ink-dark)', letterSpacing: '0.04em' }}>
                    Summary
                  </h2>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="font-body text-sm" style={{ color: 'var(--text-secondary)' }}>Service</span>
                      <span className="font-body text-sm" style={{ color: 'var(--ink-dark)', fontWeight: 500 }}>{serviceInfo.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-body text-sm" style={{ color: 'var(--text-secondary)' }}>Date</span>
                      <span className="font-body text-sm" style={{ color: 'var(--ink-dark)', fontWeight: 500 }}>{dayjs(selectedDate).format('dddd, MMM D')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-body text-sm" style={{ color: 'var(--text-secondary)' }}>Time</span>
                      <span className="font-body text-sm" style={{ color: 'var(--ink-dark)', fontWeight: 500 }}>{selectedTime}</span>
                    </div>
                    <div className="flex justify-between pt-3 border-t" style={{ borderColor: 'var(--border-default)' }}>
                      <span className="font-headline" style={{ fontSize: 16, fontWeight: 600, color: 'var(--ink-dark)' }}>Total</span>
                      <span className="font-headline" style={{ fontSize: 22, fontWeight: 600, color: 'var(--clay)' }}>
                        ₹{serviceInfo.price.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Confirm Button */}
                <button
                  onClick={handleSubmit}
                  disabled={!canConfirm || isSubmitting}
                  className="w-full font-body uppercase text-sm py-4 rounded-full min-h-[56px] disabled:opacity-40 transition-all hover:scale-[1.015] active:scale-[0.99] mt-8"
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: '0.22em',
                    backgroundColor: 'var(--clay)',
                    color: 'var(--text-on-clay)',
                  }}
                >
                  {isSubmitting ? 'Processing...' : `Confirm Booking — ₹${serviceInfo.price.toLocaleString('en-IN')}`}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <FooterSection />
    </Layout>
  );
}
