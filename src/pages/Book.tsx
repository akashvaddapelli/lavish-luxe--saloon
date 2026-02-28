import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/layout/Layout';
import { ChevronLeft } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import GenderStep from '@/components/booking/GenderStep';
import ServiceStep from '@/components/booking/ServiceStep';
import DateStep from '@/components/booking/DateStep';
import TimeStep from '@/components/booking/TimeStep';
import DetailsStep from '@/components/booking/DetailsStep';
import PaymentStep from '@/components/booking/PaymentStep';
import ConfirmationStep from '@/components/booking/ConfirmationStep';

const STEP_LABELS = ['Gender', 'Services', 'Date', 'Time', 'Details', 'Payment'];

export default function BookPage() {
  const [step, setStep] = useState(1);
  const [gender, setGender] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingRef, setBookingRef] = useState('');

  // Track previous service IDs to detect changes and reset time
  const prevServiceIdsRef = useRef<string[]>([]);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data, error } = await supabase.from('service_categories').select('*').order('sort_order');
      if (error) throw error;
      return data;
    },
  });

  const { data: services } = useQuery({
    queryKey: ['services-book', selectedCategoryId],
    queryFn: async () => {
      let query = supabase.from('services').select('*').order('sort_order');
      if (selectedCategoryId) query = query.eq('category_id', selectedCategoryId);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  const selectedServices = useMemo(
    () => services?.filter(s => selectedServiceIds.includes(s.id)) || [],
    [services, selectedServiceIds]
  );

  const totalPrice = useMemo(
    () => selectedServices.reduce((sum, s) => sum + Number(s.price), 0),
    [selectedServices]
  );

  const totalDuration = useMemo(
    () => selectedServices.reduce((sum, s) => sum + (s.duration_minutes || 30), 0),
    [selectedServices]
  );

  // TIME RESET GUARD: Reset selectedTime when services change after time was selected
  useEffect(() => {
    const prev = prevServiceIdsRef.current;
    const changed = prev.length !== selectedServiceIds.length ||
      prev.some((id, i) => selectedServiceIds[i] !== id);
    if (changed && selectedTime && prev.length > 0) {
      setSelectedTime(null);
      if (step > 4) setStep(4);
    }
    prevServiceIdsRef.current = [...selectedServiceIds];
  }, [selectedServiceIds]);

  const handleToggleService = useCallback((id: string) => {
    setSelectedServiceIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  }, []);

  const handleApplyCoupon = useCallback(async () => {
    if (!couponCode) return;
    const { data } = await supabase.from('coupons').select('*').eq('code', couponCode).eq('is_active', true).maybeSingle();
    if (!data) { toast.error('Invalid or expired coupon'); return; }
    const disc = data.discount_type === 'percentage'
      ? Math.min(totalPrice * Number(data.discount_value) / 100, Number(data.max_discount) || Infinity)
      : Number(data.discount_value);
    setDiscount(disc);
    setCouponApplied(true);
    toast.success(`Coupon applied! ₹${disc} off`);
  }, [couponCode, totalPrice]);

  const handleSubmit = async () => {
    // DUPLICATE SUBMIT PROTECTION
    if (isSubmitting) return;

    if (selectedServiceIds.length === 0 || !selectedDate || !selectedTime || !customerName || !customerPhone) {
      toast.error('Please fill in all required fields');
      return;
    }
    setIsSubmitting(true);

    try {
      // Simulate 1.5s payment processing
      await new Promise(resolve => setTimeout(resolve, 1500));

      const { data: user } = await supabase.auth.getUser();
      const finalAmount = Math.max(0, totalPrice - discount);

      const primaryService = selectedServices[0];
      const additionalNames = selectedServices.slice(1).map(s => s.name).join(', ');

      const { data, error } = await supabase.from('bookings').insert({
        user_id: user?.user?.id || null,
        service_id: primaryService?.id || null,
        stylist_id: null,
        booking_date: format(selectedDate, 'yyyy-MM-dd'),
        booking_time: selectedTime,
        duration_minutes: totalDuration,
        amount: finalAmount,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: customerEmail || null,
        special_requests: [additionalNames ? `Additional services: ${additionalNames}` : '', specialRequests].filter(Boolean).join('\n') || null,
        coupon_code: couponApplied ? couponCode : null,
        discount_amount: discount || null,
        status: 'confirmed',
        payment_status: 'pay_at_salon',
      }).select('booking_ref').single();

      if (error) {
        toast.error('Failed to book. Please try again.');
        setIsSubmitting(false);
      } else {
        setBookingRef(data?.booking_ref || 'LUXE-0000');
        toast.success('Booking confirmed!');
        setStep(7);
        setIsSubmitting(false);
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
      setIsSubmitting(false);
    }
  };

  const canContinue = () => {
    switch (step) {
      case 1: return !!gender;
      case 2: return selectedServiceIds.length > 0;
      case 3: return !!selectedDate;
      case 4: return !!selectedTime;
      case 5: return !!customerName.trim() && !!customerPhone.trim() && !!customerEmail.trim();
      case 6: return !isSubmitting;
      default: return false;
    }
  };

  const handleContinue = () => {
    if (step === 6) {
      handleSubmit();
    } else {
      setStep(step + 1);
    }
  };

  return (
    <Layout>
      <div className="pt-24 md:pt-32 pb-32 md:pb-12 px-4 max-w-[640px] mx-auto min-h-screen">
        {/* Progress indicator */}
        {step < 7 && (
          <div className="mb-8">
            <div className="flex items-center gap-1.5 mb-3 max-w-md mx-auto">
              {STEP_LABELS.map((_, i) => (
                <div
                  key={i}
                  className="flex-1 h-[3px] rounded-full transition-all"
                  style={{ backgroundColor: i + 1 <= step ? 'var(--sage)' : 'var(--border-default)' }}
                />
              ))}
            </div>
            <div className="flex items-center justify-between">
              {step > 1 ? (
                <button
                  onClick={() => setStep(step - 1)}
                  className="flex items-center gap-1 min-h-[44px]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <ChevronLeft size={18} />
                  <span className="font-body text-sm">Back</span>
                </button>
              ) : <div />}
              <span className="font-body text-xs" style={{ color: 'var(--text-muted)' }}>
                Step {step} of {STEP_LABELS.length}
              </span>
            </div>
          </div>
        )}

        {/* Steps */}
        {step === 1 && (
          <GenderStep selected={gender} onSelect={(g) => { setGender(g); setStep(2); }} />
        )}
        {step === 2 && (
          <ServiceStep
            categories={categories}
            services={services}
            selectedCategoryId={selectedCategoryId}
            selectedServiceIds={selectedServiceIds}
            onCategorySelect={setSelectedCategoryId}
            onToggleService={handleToggleService}
            totalDuration={totalDuration}
            totalPrice={totalPrice}
          />
        )}
        {step === 3 && (
          <DateStep selectedDate={selectedDate} onDateSelect={setSelectedDate} />
        )}
        {step === 4 && (
          <TimeStep selectedDate={selectedDate} selectedTime={selectedTime} onTimeSelect={setSelectedTime} totalDuration={totalDuration} />
        )}
        {step === 5 && (
          <DetailsStep
            customerName={customerName}
            customerPhone={customerPhone}
            customerEmail={customerEmail}
            specialRequests={specialRequests}
            onNameChange={setCustomerName}
            onPhoneChange={setCustomerPhone}
            onEmailChange={setCustomerEmail}
            onRequestsChange={setSpecialRequests}
          />
        )}
        {step === 6 && (
          <PaymentStep
            selectedServices={selectedServices}
            selectedDate={selectedDate}
            selectedTime={selectedTime}
            customerName={customerName}
            totalDuration={totalDuration}
            totalPrice={totalPrice}
            discount={discount}
            couponCode={couponCode}
            onCouponChange={setCouponCode}
            onApplyCoupon={handleApplyCoupon}
            couponApplied={couponApplied}
            submitting={isSubmitting}
            onSubmit={handleSubmit}
          />
        )}
        {step === 7 && (
          <ConfirmationStep
            bookingRef={bookingRef}
            selectedServices={selectedServices}
            selectedDate={selectedDate}
            selectedTime={selectedTime}
            customerName={customerName}
            finalAmount={Math.max(0, totalPrice - discount)}
          />
        )}

        {/* Sticky bottom CTA */}
        {step >= 2 && step < 7 && (
          <div
            className="fixed bottom-0 left-0 right-0 p-4 safe-bottom"
            style={{
              backgroundColor: 'var(--bg-primary)',
              borderTop: '1px solid var(--border-default)',
              zIndex: 'var(--z-bottom-nav)',
            } as React.CSSProperties}
          >
            <div className="max-w-[640px] mx-auto">
              <button
                onClick={handleContinue}
                disabled={!canContinue() || isSubmitting}
                className="w-full font-body text-sm py-4 rounded-full min-h-[52px] disabled:opacity-40 transition-all active:scale-[1.015]"
                style={{
                  backgroundColor: 'var(--sage)',
                  color: 'var(--text-on-sage)',
                  fontWeight: 500,
                }}
              >
                {step === 6
                  ? (isSubmitting ? 'Processing...' : `Confirm Booking — ₹${Math.max(0, totalPrice - discount).toLocaleString('en-IN')}`)
                  : 'Continue'
                }
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
