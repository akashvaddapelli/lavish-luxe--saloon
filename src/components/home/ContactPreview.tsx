import { MapPin, Phone, Mail, Clock, MessageCircle } from 'lucide-react';
import FadeUp from '../ui/FadeUp';
import SectionHeading from '../ui/SectionHeading';

const hours = [
  { day: 'Monday – Friday', time: '9:00 AM – 8:00 PM' },
  { day: 'Saturday', time: '9:00 AM – 9:00 PM' },
  { day: 'Sunday', time: '10:00 AM – 6:00 PM' },
];

export default function ContactPreview() {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const hour = now.getHours();
  const isOpen = dayOfWeek === 0
    ? (hour >= 10 && hour < 18)
    : (hour >= 9 && hour < (dayOfWeek === 6 ? 21 : 20));

  return (
    <section className="py-12 md:py-20 px-4 md:px-10">
      <SectionHeading label="Find Us" title="Visit LUXE" />

      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
        {/* Map */}
        <FadeUp>
          <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'var(--gold-border)' }}>
            <iframe
              src="https://maps.google.com/maps?q=Bandra+West+Mumbai&output=embed"
              width="100%"
              height="320"
              className="w-full"
              style={{ border: 'none' }}
              loading="lazy"
              allowFullScreen
              title="LUXE Salon Location"
            />
          </div>
        </FadeUp>

        {/* Info */}
        <FadeUp delay={0.1}>
          <div className="space-y-5">
            {/* Status */}
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{
                  backgroundColor: isOpen ? 'var(--success)' : 'var(--error)',
                  animation: isOpen ? 'breathe 2s ease infinite' : 'none',
                }}
              />
              <span className="font-logo text-[12px] uppercase tracking-[2px]" style={{ color: isOpen ? 'var(--success)' : 'var(--error)' }}>
                {isOpen ? 'Open Now' : 'Closed'}
              </span>
            </div>

            <div className="flex items-start gap-3">
              <MapPin size={18} className="shrink-0 mt-0.5" style={{ color: 'var(--gold)' }} />
              <a href="https://maps.google.com/?q=Bandra+West+Mumbai" target="_blank" rel="noopener noreferrer"
                className="font-body text-[14px] hover:underline" style={{ color: 'var(--text-primary)' }}>
                42 Hill Road, Bandra West, Mumbai 400050
              </a>
            </div>

            <a href="tel:+919876543210" className="flex items-center gap-3 min-h-[44px]">
              <Phone size={18} style={{ color: 'var(--gold)' }} />
              <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>+91 98765 43210</span>
            </a>

            <a href="mailto:hello@luxesalon.in" className="flex items-center gap-3 min-h-[44px]">
              <Mail size={18} style={{ color: 'var(--gold)' }} />
              <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>hello@luxesalon.in</span>
            </a>

            {/* Hours */}
            <div className="pt-3 border-t" style={{ borderColor: 'var(--gold-border)' }}>
              <div className="flex items-center gap-2 mb-3">
                <Clock size={16} style={{ color: 'var(--gold)' }} />
                <span className="font-logo text-[11px] uppercase tracking-[2px]" style={{ color: 'var(--gold)' }}>Business Hours</span>
              </div>
              {hours.map(h => (
                <div key={h.day} className="flex justify-between py-1.5">
                  <span className="font-body text-[13px]" style={{ color: 'var(--text-secondary)' }}>{h.day}</span>
                  <span className="font-body text-[13px] font-medium" style={{ color: 'var(--text-primary)' }}>{h.time}</span>
                </div>
              ))}
            </div>

            {/* WhatsApp */}
            <a
              href="https://wa.me/919876543210?text=Hi%2C+I+want+to+book+an+appointment"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 rounded-full min-h-[48px] font-logo text-[11px] uppercase tracking-[2px] transition-all"
              style={{
                backgroundColor: '#25D366',
                color: '#fff',
                animation: 'whatsappPulse 2.5s ease infinite',
              }}
            >
              <MessageCircle size={18} /> Chat on WhatsApp
            </a>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
