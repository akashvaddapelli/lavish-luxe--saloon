import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { supabase } from '@/integrations/supabase/client';
import { MapPin, Phone, Mail, Clock, MessageCircle } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import SectionHeading from '@/components/ui/SectionHeading';
import FadeUp from '@/components/ui/FadeUp';
import FooterSection from '@/components/home/FooterSection';
import toast from 'react-hot-toast';

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Valid email required'),
  phone: z.string().optional(),
  subject: z.string().optional(),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type ContactForm = z.infer<typeof contactSchema>;

const hours = [
  { day: 'Monday – Friday', time: '9:00 AM – 8:00 PM' },
  { day: 'Saturday', time: '9:00 AM – 9:00 PM' },
  { day: 'Sunday', time: '10:00 AM – 6:00 PM' },
];

export default function ContactPage() {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors }, reset } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactForm) => {
    setLoading(true);
    const { error } = await supabase.from('contact_messages').insert({
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      subject: data.subject || null,
      message: data.message,
    });
    setLoading(false);
    if (error) {
      toast.error('Failed to send message. Try again.');
    } else {
      toast.success("Message sent! We'll reply within 24 hours 💌");
      reset();
    }
  };

  const inputStyle = {
    backgroundColor: 'var(--bg-input)',
    borderColor: 'var(--gold-border)',
    color: 'var(--text-primary)',
  };

  return (
    <Layout>
      <div className="pt-20 md:pt-28 pb-12 md:pb-20">
        <SectionHeading label="Get in Touch" title="Contact Us" subtitle="We'd love to hear from you." />

        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 px-4">
          {/* Map & Info */}
          <FadeUp>
            <div className="space-y-6">
              <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'var(--gold-border)' }}>
                <iframe
                  src="https://maps.google.com/maps?q=Bandra+West+Mumbai&output=embed"
                  width="100%" height="280"
                  className="w-full" style={{ border: 'none' }}
                  loading="lazy" allowFullScreen title="LUXE Salon Location"
                />
              </div>

              <div className="space-y-4">
                <a href="https://maps.google.com/?q=Bandra+West+Mumbai" target="_blank" rel="noopener noreferrer" className="flex items-start gap-3">
                  <MapPin size={18} className="shrink-0 mt-0.5" style={{ color: 'var(--gold)' }} />
                  <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>42 Hill Road, Bandra West, Mumbai 400050</span>
                </a>
                <a href="tel:+919876543210" className="flex items-center gap-3 min-h-[44px]">
                  <Phone size={18} style={{ color: 'var(--gold)' }} />
                  <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>+91 98765 43210</span>
                </a>
                <a href="mailto:hello@luxesalon.in" className="flex items-center gap-3 min-h-[44px]">
                  <Mail size={18} style={{ color: 'var(--gold)' }} />
                  <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>hello@luxesalon.in</span>
                </a>
              </div>

              <div className="pt-3 border-t" style={{ borderColor: 'var(--gold-border)' }}>
                <div className="flex items-center gap-2 mb-3">
                  <Clock size={16} style={{ color: 'var(--gold)' }} />
                  <span className="font-logo text-[11px] uppercase tracking-[2px]" style={{ color: 'var(--gold)' }}>Hours</span>
                </div>
                {hours.map(h => (
                  <div key={h.day} className="flex justify-between py-1">
                    <span className="font-body text-[13px]" style={{ color: 'var(--text-secondary)' }}>{h.day}</span>
                    <span className="font-body text-[13px]" style={{ color: 'var(--text-primary)' }}>{h.time}</span>
                  </div>
                ))}
              </div>

              <a href="https://wa.me/919876543210?text=Hi%2C+I+want+to+book" target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3 rounded-full min-h-[48px] font-logo text-[11px] uppercase tracking-[2px]"
                style={{ backgroundColor: '#25D366', color: '#fff' }}>
                <MessageCircle size={18} /> WhatsApp Us
              </a>
            </div>
          </FadeUp>

          {/* Form */}
          <FadeUp delay={0.1}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="font-caption text-[11px] uppercase tracking-[1.5px] block mb-2" style={{ color: 'var(--gold)' }}>Name *</label>
                <input {...register('name')} className="w-full h-12 px-4 rounded-lg border font-body text-[15px] focus:outline-none" style={inputStyle} placeholder="Your name" />
                {errors.name && <p className="font-body text-[12px] mt-1" style={{ color: 'var(--error)' }}>{errors.name.message}</p>}
              </div>
              <div>
                <label className="font-caption text-[11px] uppercase tracking-[1.5px] block mb-2" style={{ color: 'var(--gold)' }}>Email *</label>
                <input {...register('email')} type="email" className="w-full h-12 px-4 rounded-lg border font-body text-[15px] focus:outline-none" style={inputStyle} placeholder="your@email.com" />
                {errors.email && <p className="font-body text-[12px] mt-1" style={{ color: 'var(--error)' }}>{errors.email.message}</p>}
              </div>
              <div>
                <label className="font-caption text-[11px] uppercase tracking-[1.5px] block mb-2" style={{ color: 'var(--gold)' }}>Phone</label>
                <input {...register('phone')} className="w-full h-12 px-4 rounded-lg border font-body text-[15px] focus:outline-none" style={inputStyle} placeholder="+91 98765 43210" />
              </div>
              <div>
                <label className="font-caption text-[11px] uppercase tracking-[1.5px] block mb-2" style={{ color: 'var(--gold)' }}>Subject</label>
                <select {...register('subject')} className="w-full h-12 px-4 rounded-lg border font-body text-[15px] focus:outline-none" style={inputStyle}>
                  <option value="">Select a topic</option>
                  <option value="booking">Booking Inquiry</option>
                  <option value="feedback">Feedback</option>
                  <option value="partnership">Partnership</option>
                  <option value="complaint">Complaint</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="font-caption text-[11px] uppercase tracking-[1.5px] block mb-2" style={{ color: 'var(--gold)' }}>Message *</label>
                <textarea {...register('message')} rows={4} className="w-full px-4 py-3 rounded-lg border font-body text-[15px] focus:outline-none resize-none" style={inputStyle} placeholder="How can we help?" />
                {errors.message && <p className="font-body text-[12px] mt-1" style={{ color: 'var(--error)' }}>{errors.message.message}</p>}
              </div>
              <button type="submit" disabled={loading}
                className="w-full font-logo text-[12px] uppercase tracking-[2px] py-3.5 rounded-full min-h-[48px] relative overflow-hidden disabled:opacity-50"
                style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}>
                <span className="relative z-10">{loading ? 'Sending...' : 'Send Message'}</span>
                <span className="absolute inset-0" style={{
                  background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.18) 50%, transparent 80%)',
                  backgroundSize: '250% 100%', animation: 'btnShimmer 3.5s ease infinite',
                }} />
              </button>
            </form>
          </FadeUp>
        </div>
      </div>
      <FooterSection />
    </Layout>
  );
}
