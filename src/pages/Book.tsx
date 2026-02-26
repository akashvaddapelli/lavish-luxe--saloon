import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import SectionHeading from '@/components/ui/SectionHeading';
import FadeUp from '@/components/ui/FadeUp';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Clock, User, Calendar } from 'lucide-react';
import { format, addDays, isSameDay } from 'date-fns';
import toast from 'react-hot-toast';

export default function BookPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const preselectedService = searchParams.get('service');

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
  const [submitting, setSubmitting] = useState(false);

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

  // Generate next 14 days
  const dateOptions = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(new Date(), i)), []);

  // Generate time slots
  const timeSlots = useMemo(() => {
    const slots: string[] = [];
    for (let h = 9; h < 20; h++) {
      slots.push(`${h.toString().padStart(2, '0')}:00`);
      slots.push(`${h.toString().padStart(2, '0')}:30`);
    }
    return slots;
  }, []);

  const handleSubmit = async () => {
    if (!selectedServiceId || !selectedDate || !selectedTime || !customerName || !customerPhone) {
      toast.error('Please fill in all required fields');
      return;
    }
    setSubmitting(true);
    const { data: user } = await supabase.auth.getUser();
    const { error } = await supabase.from('bookings').insert({
      user_id: user?.user?.id || null,
      service_id: selectedServiceId,
      stylist_id: selectedStylistId,
      booking_date: format(selectedDate, 'yyyy-MM-dd'),
      booking_time: selectedTime,
      duration_minutes: selectedService?.duration_minutes || 30,
      amount: Number(selectedService?.price) || 0,
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_email: customerEmail || null,
      special_requests: specialRequests || null,
      status: 'confirmed',
      payment_status: 'pay_at_salon',
    });
    setSubmitting(false);
    if (error) {
      toast.error('Failed to book. Please try again.');
    } else {
      toast.success('Booking confirmed! 🎉');
      navigate('/');
    }
  };

  const inputStyle = {
    backgroundColor: 'var(--bg-input)',
    borderColor: 'var(--gold-border)',
    color: 'var(--text-primary)',
  };

  const totalSteps = 4;

  return (
    <Layout>
      <div className="pt-20 md:pt-28 pb-24 md:pb-12 px-4 max-w-2xl mx-auto">
        <SectionHeading label="Book Now" title="Your Appointment" />

        {/* Progress */}
        <div className="flex items-center gap-2 mb-8 max-w-md mx-auto">
          {Array.from({ length: totalSteps }, (_, i) => (
            <div key={i} className="flex-1 h-1 rounded-full transition-all" style={{
              backgroundColor: i + 1 <= step ? 'var(--gold)' : 'var(--bg-elevated)',
            }} />
          ))}
        </div>

        {/* Step 1: Select Service */}
        {step === 1 && (
          <FadeUp>
            <h3 className="font-display text-[24px] mb-4" style={{ color: 'var(--text-primary)' }}>Choose a Service</h3>

            {/* Category filter */}
            <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-5 pb-2">
              <button onClick={() => setSelectedCategoryId(null)}
                className="font-caption text-[10px] uppercase tracking-[1.5px] px-3 py-2 rounded-full whitespace-nowrap min-h-[44px]"
                style={{
                  backgroundColor: !selectedCategoryId ? 'var(--gold)' : 'var(--bg-card)',
                  color: !selectedCategoryId ? 'var(--bg-primary)' : 'var(--text-secondary)',
                  border: `1px solid var(--gold-border)`,
                }}>All</button>
              {categories?.map(cat => (
                <button key={cat.id} onClick={() => setSelectedCategoryId(cat.id)}
                  className="font-caption text-[10px] uppercase tracking-[1.5px] px-3 py-2 rounded-full whitespace-nowrap min-h-[44px]"
                  style={{
                    backgroundColor: selectedCategoryId === cat.id ? 'var(--gold)' : 'var(--bg-card)',
                    color: selectedCategoryId === cat.id ? 'var(--bg-primary)' : 'var(--text-secondary)',
                    border: `1px solid var(--gold-border)`,
                  }}>{cat.icon} {cat.name}</button>
              ))}
            </div>

            <div className="space-y-2 max-h-[50vh] overflow-y-auto">
              {services?.map(service => (
                <button key={service.id}
                  onClick={() => { setSelectedServiceId(service.id); setStep(2); }}
                  className="w-full text-left p-4 rounded-xl border transition-all flex justify-between items-center min-h-[56px]"
                  style={{
                    backgroundColor: selectedServiceId === service.id ? 'var(--gold-subtle)' : 'var(--bg-card)',
                    borderColor: selectedServiceId === service.id ? 'var(--gold)' : 'var(--gold-border)',
                  }}>
                  <div>
                    <span className="font-display text-[18px] block" style={{ color: 'var(--text-primary)' }}>{service.name}</span>
                    <span className="font-body text-[13px] flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                      <Clock size={12} /> {service.duration_minutes} min
                    </span>
                  </div>
                  <span className="font-display font-semibold text-[20px]" style={{ color: 'var(--gold)' }}>₹{Number(service.price).toLocaleString('en-IN')}</span>
                </button>
              ))}
            </div>
          </FadeUp>
        )}

        {/* Step 2: Select Stylist */}
        {step === 2 && (
          <FadeUp>
            <h3 className="font-display text-[24px] mb-4" style={{ color: 'var(--text-primary)' }}>Choose a Stylist</h3>
            <button onClick={() => { setSelectedStylistId(null); setStep(3); }}
              className="w-full text-left p-4 rounded-xl border transition-all mb-2 min-h-[56px]"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
              <span className="font-display text-[18px]" style={{ color: 'var(--text-primary)' }}>Any Available Stylist</span>
            </button>
            {stylists?.map(stylist => (
              <button key={stylist.id}
                onClick={() => { setSelectedStylistId(stylist.id); setStep(3); }}
                className="w-full text-left p-4 rounded-xl border transition-all mb-2 flex items-center gap-4 min-h-[56px]"
                style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
                <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                  <span className="font-display text-[20px]" style={{ color: 'var(--gold-dark)' }}>{stylist.name.charAt(0)}</span>
                </div>
                <div>
                  <span className="font-display text-[18px] block" style={{ color: 'var(--text-primary)' }}>{stylist.name}</span>
                  <span className="font-caption text-[11px] uppercase tracking-[1px]" style={{ color: 'var(--gold)' }}>{stylist.role}</span>
                </div>
              </button>
            ))}
          </FadeUp>
        )}

        {/* Step 3: Date & Time */}
        {step === 3 && (
          <FadeUp>
            <h3 className="font-display text-[24px] mb-4" style={{ color: 'var(--text-primary)' }}>Pick Date & Time</h3>

            {/* Date scroll */}
            <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-6 pb-2">
              {dateOptions.map(date => (
                <button key={date.toISOString()}
                  onClick={() => setSelectedDate(date)}
                  className="flex flex-col items-center px-3 py-2 rounded-xl min-w-[60px] min-h-[68px] transition-all"
                  style={{
                    backgroundColor: isSameDay(selectedDate, date) ? 'var(--gold)' : 'var(--bg-card)',
                    color: isSameDay(selectedDate, date) ? 'var(--bg-primary)' : 'var(--text-secondary)',
                    border: `1px solid var(--gold-border)`,
                  }}>
                  <span className="font-caption text-[10px] uppercase">{format(date, 'EEE')}</span>
                  <span className="font-display text-[20px] font-semibold">{format(date, 'd')}</span>
                  <span className="font-caption text-[9px] uppercase">{format(date, 'MMM')}</span>
                </button>
              ))}
            </div>

            {/* Time grid */}
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-6">
              {timeSlots.map(time => (
                <button key={time}
                  onClick={() => setSelectedTime(time)}
                  className="font-body text-[14px] py-2.5 rounded-lg transition-all min-h-[44px]"
                  style={{
                    backgroundColor: selectedTime === time ? 'var(--gold)' : 'var(--bg-card)',
                    color: selectedTime === time ? 'var(--bg-primary)' : 'var(--text-secondary)',
                    border: `1px solid var(--gold-border)`,
                  }}>
                  {time}
                </button>
              ))}
            </div>

            {selectedTime && (
              <button onClick={() => setStep(4)}
                className="w-full font-logo text-[12px] uppercase tracking-[2px] py-3.5 rounded-full min-h-[48px]"
                style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}>
                Continue
              </button>
            )}
          </FadeUp>
        )}

        {/* Step 4: Details & Confirm */}
        {step === 4 && (
          <FadeUp>
            <h3 className="font-display text-[24px] mb-4" style={{ color: 'var(--text-primary)' }}>Your Details</h3>

            {/* Summary */}
            <div className="rounded-xl p-4 mb-6 space-y-2" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--gold-border)' }}>
              <div className="flex justify-between">
                <span className="font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>Service</span>
                <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>{selectedService?.name}</span>
              </div>
              {selectedStylist && (
                <div className="flex justify-between">
                  <span className="font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>Stylist</span>
                  <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>{selectedStylist.name}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>Date</span>
                <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>{format(selectedDate, 'EEE, MMM d')}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>Time</span>
                <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>{selectedTime}</span>
              </div>
              <div className="flex justify-between pt-2 border-t" style={{ borderColor: 'var(--gold-border)' }}>
                <span className="font-body text-[14px] font-medium" style={{ color: 'var(--text-primary)' }}>Total</span>
                <span className="font-display font-semibold text-[22px]" style={{ color: 'var(--gold)' }}>₹{Number(selectedService?.price || 0).toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="font-caption text-[11px] uppercase tracking-[1.5px] block mb-2" style={{ color: 'var(--gold)' }}>Name *</label>
                <input value={customerName} onChange={e => setCustomerName(e.target.value)}
                  className="w-full h-12 px-4 rounded-lg border font-body text-[15px] focus:outline-none" style={inputStyle} placeholder="Your full name" />
              </div>
              <div>
                <label className="font-caption text-[11px] uppercase tracking-[1.5px] block mb-2" style={{ color: 'var(--gold)' }}>Phone *</label>
                <input value={customerPhone} onChange={e => setCustomerPhone(e.target.value)}
                  className="w-full h-12 px-4 rounded-lg border font-body text-[15px] focus:outline-none" style={inputStyle} placeholder="+91 98765 43210" />
              </div>
              <div>
                <label className="font-caption text-[11px] uppercase tracking-[1.5px] block mb-2" style={{ color: 'var(--gold)' }}>Email</label>
                <input value={customerEmail} onChange={e => setCustomerEmail(e.target.value)}
                  className="w-full h-12 px-4 rounded-lg border font-body text-[15px] focus:outline-none" style={inputStyle} placeholder="your@email.com" />
              </div>
              <div>
                <label className="font-caption text-[11px] uppercase tracking-[1.5px] block mb-2" style={{ color: 'var(--gold)' }}>Special Requests</label>
                <textarea value={specialRequests} onChange={e => setSpecialRequests(e.target.value)}
                  className="w-full h-24 px-4 py-3 rounded-lg border font-body text-[15px] focus:outline-none resize-none" style={inputStyle} placeholder="Any preferences..." />
              </div>
            </div>

            <button onClick={handleSubmit} disabled={submitting || !customerName || !customerPhone}
              className="w-full font-logo text-[12px] uppercase tracking-[2px] py-3.5 rounded-full mt-6 relative overflow-hidden min-h-[48px] disabled:opacity-50"
              style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}>
              <span className="relative z-10">{submitting ? 'Booking...' : 'Confirm Booking — Pay at Salon'}</span>
              <span className="absolute inset-0" style={{
                background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.18) 50%, transparent 80%)',
                backgroundSize: '250% 100%',
                animation: 'btnShimmer 3.5s ease infinite',
              }} />
            </button>
          </FadeUp>
        )}

        {/* Back button for steps > 1 */}
        {step > 1 && (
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
