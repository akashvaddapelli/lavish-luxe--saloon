'use client';
import { useState } from 'react';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import FooterSection from '@/components/home/FooterSection';
import SectionHeading from '@/components/ui/SectionHeading';
import FadeUp from '@/components/ui/FadeUp';
import toast from 'react-hot-toast';

const hours = [
  { day: 'Monday – Friday', time: '9:00 AM – 8:00 PM' },
  { day: 'Saturday', time: '9:00 AM – 9:00 PM' },
  { day: 'Sunday', time: '10:00 AM – 6:00 PM' },
];

const inputStyle = { backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' };

export default function ContactPage() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) { toast.error('Please fill in all required fields'); return; }
    setLoading(true);
    const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setLoading(false);
    if (res.ok) { toast.success("Message sent! We'll reply within 24 hours"); setForm({ name: '', email: '', phone: '', subject: '', message: '' }); }
    else toast.error('Failed to send message. Try again.');
  };

  return (
    <Layout>
      <div className="pt-20 md:pt-28 pb-12 md:pb-20">
        <SectionHeading label="Get In Touch" title="Contact Us" subtitle="We'd love to hear from you. Reach out anytime." />

        <div className="grid md:grid-cols-2 gap-8 md:gap-12 max-w-5xl mx-auto px-6">
          <FadeUp>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--clay-subtle)' }}>
                  <MapPin size={16} style={{ color: 'var(--clay)' }} />
                </div>
                <div>
                  <h4 className="font-body text-sm mb-1" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Address</h4>
                  <p className="font-body text-sm" style={{ color: 'var(--text-secondary)' }}>42 Hill Road, Bandra West, Mumbai 400050</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--clay-subtle)' }}>
                  <Phone size={16} style={{ color: 'var(--clay)' }} />
                </div>
                <div>
                  <h4 className="font-body text-sm mb-1" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Phone</h4>
                  <a href="tel:+919876543210" className="font-body text-sm hover:opacity-70 transition-opacity" style={{ color: 'var(--text-secondary)' }}>+91 98765 43210</a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--clay-subtle)' }}>
                  <Mail size={16} style={{ color: 'var(--clay)' }} />
                </div>
                <div>
                  <h4 className="font-body text-sm mb-1" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Email</h4>
                  <a href="mailto:hello@luxesalon.in" className="font-body text-sm hover:opacity-70 transition-opacity" style={{ color: 'var(--text-secondary)' }}>hello@luxesalon.in</a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--clay-subtle)' }}>
                  <Clock size={16} style={{ color: 'var(--clay)' }} />
                </div>
                <div>
                  <h4 className="font-body text-sm mb-2" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Hours</h4>
                  {hours.map(h => (
                    <div key={h.day} className="flex justify-between gap-4 mb-1">
                      <span className="font-body text-sm" style={{ color: 'var(--text-secondary)' }}>{h.day}</span>
                      <span className="font-body text-sm" style={{ color: 'var(--text-muted)' }}>{h.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </FadeUp>

          <FadeUp delay={0.1}>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Name *" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} placeholder="Your name" />
                <Field label="Email *" value={form.email} onChange={v => setForm(f => ({ ...f, email: v }))} placeholder="your@email.com" type="email" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Phone" value={form.phone} onChange={v => setForm(f => ({ ...f, phone: v }))} placeholder="+91 ..." />
                <Field label="Subject" value={form.subject} onChange={v => setForm(f => ({ ...f, subject: v }))} placeholder="Inquiry about..." />
              </div>
              <div>
                <label className="font-body text-xs block mb-2" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Message *</label>
                <textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} rows={5} placeholder="Your message..." className="w-full px-4 py-3 rounded-xl border font-body text-sm focus:outline-none resize-none" style={inputStyle as React.CSSProperties} />
              </div>
              <button type="submit" disabled={loading} className="w-full font-body text-sm py-3.5 rounded-full min-h-[52px] disabled:opacity-50" style={{ backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)', fontWeight: 500 }}>
                {loading ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </FadeUp>
        </div>
      </div>
      <FooterSection />
    </Layout>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; placeholder: string; type?: string }) {
  return (
    <div>
      <label className="font-body text-xs block mb-2" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="w-full h-11 px-4 rounded-xl border font-body text-sm focus:outline-none" style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }} />
    </div>
  );
}
