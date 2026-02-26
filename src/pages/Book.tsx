import { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import SectionHeading from '@/components/ui/SectionHeading';
import { ChevronLeft } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

import ServiceStep from '@/components/booking/ServiceStep';
import StylistStep from '@/components/booking/StylistStep';
import DateTimeStep from '@/components/booking/DateTimeStep';
import DetailsStep from '@/components/booking/DetailsStep';
import PaymentStep from '@/components/booking/PaymentStep';
import ConfirmationStep from '@/components/booking/ConfirmationStep';

export default function BookPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [selectedStylistId, setSelectedStylistId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookingRef, setBookingRef] = useState('');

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

  const { data: stylists } = useQuery({
    queryKey: ['stylists'],
    queryFn: async () => {
      const { data, error } = await supabase.from('stylists').select('*').order('sort_order');
      if (error) throw error;
      return data;
    },
  });

  const selectedService = services?.find(s => s.id === selectedServiceId);
  const selectedStylist = stylists?.find(s => s.id === selectedStylistId);

  const handleApplyCoupon = useCallback(async () => {
    if (!couponCode) return;
    const { data } = await supabase.from('coupons').select('*').eq('code', couponCode).eq('is_active', true).maybeSingle();
    if (!data) { toast.error('Invalid or expired coupon'); return; }
    const price = Number(selectedService?.price || 0);
    const disc = data.discount_type === 'percentage'
      ? Math.min(price * data.discount_value / 100, data.max_discount || Infinity)
      : data.discount_value;
    setDiscount(disc);
    setCouponApplied(true);
    toast.success(`Coupon applied! ₹${disc} off`);
  }, [couponCode, selectedService]);

  const handleSubmit = async () => {
    if (!selectedServiceId || !selectedDate || !selectedTime || !customerName || !customerPhone) {
      toast.error('Please fill in all required fields');
      return;
    }
    setSubmitting(true);
    const { data: user } = await supabase.auth.getUser();
    const price = Number(selectedService?.price || 0);
    const finalAmount = Math.max(0, price - discount);

    const { data, error } = await supabase.from('bookings').insert({
      user_id: user?.user?.id || null,
      service_id: selectedServiceId,
      stylist_id: selectedStylistId,
      booking_date: format(selectedDate, 'yyyy-MM-dd'),
      booking_time: selectedTime,
      duration_minutes: selectedService?.duration_minutes || 30,
      amount: finalAmount,
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_email: customerEmail || null,
      special_requests: specialRequests || null,
      coupon_code: couponApplied ? couponCode : null,
      discount_amount: discount || null,
      status: 'confirmed',
      payment_status: 'pay_at_salon',
    }).select('booking_ref').single();

    setSubmitting(false);
    if (error) {
      toast.error('Failed to book. Please try again.');
    } else {
      setBookingRef(data?.booking_ref || 'LUXE-0000');
      toast.success('Booking confirmed! 🎉');
      setStep(6);
    }
  };

  const totalSteps = 5;

  return (
    <Layout>
      <div className="pt-20 md:pt-28 pb-24 md:pb-12 px-4 max-w-2xl mx-auto">
        {step < 6 && (
          <>
            <SectionHeading label="Book Now" title="Your Appointment" />
            <div className="flex items-center gap-2 mb-8 max-w-md mx-auto">
              {Array.from({ length: totalSteps }, (_, i) => (
                <div key={i} className="flex-1 h-1 rounded-full transition-all" style={{
                  backgroundColor: i + 1 <= step ? 'var(--gold)' : 'var(--bg-elevated)',
                }} />
              ))}
            </div>
          </>
        )}

        {step === 1 && (
          <ServiceStep categories={categories} services={services}
            selectedCategoryId={selectedCategoryId} selectedServiceId={selectedServiceId}
            onCategorySelect={setSelectedCategoryId}
            onServiceSelect={(id) => { setSelectedServiceId(id); setStep(2); }} />
        )}

        {step === 2 && (
          <StylistStep stylists={stylists}
            onSelect={(id) => { setSelectedStylistId(id); setStep(3); }} />
        )}

        {step === 3 && (
          <DateTimeStep selectedDate={selectedDate} selectedTime={selectedTime}
            onDateSelect={setSelectedDate} onTimeSelect={setSelectedTime}
            onContinue={() => setStep(4)} />
        )}

        {step === 4 && (
          <DetailsStep selectedService={selectedService} selectedStylist={selectedStylist}
            selectedDate={selectedDate} selectedTime={selectedTime}
            customerName={customerName} customerPhone={customerPhone}
            customerEmail={customerEmail} specialRequests={specialRequests}
            onNameChange={setCustomerName} onPhoneChange={setCustomerPhone}
            onEmailChange={setCustomerEmail} onRequestsChange={setSpecialRequests}
            onContinue={() => setStep(5)} />
        )}

        {step === 5 && (
          <PaymentStep selectedService={selectedService} selectedStylist={selectedStylist}
            selectedDate={selectedDate} selectedTime={selectedTime}
            customerName={customerName} couponCode={couponCode}
            onCouponChange={setCouponCode} discount={discount}
            onApplyCoupon={handleApplyCoupon} couponApplied={couponApplied}
            submitting={submitting} onSubmit={handleSubmit} />
        )}

        {step === 6 && (
          <ConfirmationStep bookingRef={bookingRef}
            selectedService={selectedService} selectedStylist={selectedStylist}
            selectedDate={selectedDate} selectedTime={selectedTime}
            customerName={customerName} finalAmount={Math.max(0, Number(selectedService?.price || 0) - discount)} />
        )}

        {step > 1 && step < 6 && (
          <button onClick={() => setStep(step - 1)}
            className="flex items-center gap-2 mt-6 min-h-[44px]" style={{ color: 'var(--text-secondary)' }}>
            <ChevronLeft size={16} />
            <span className="font-body text-[14px]">Back</span>
          </button>
        )}
      </div>
    </Layout>
  );
}
