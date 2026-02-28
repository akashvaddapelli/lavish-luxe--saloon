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
  const isOpen = dayOfWeek === 0 ? (hour >= 10 && hour < 18) : (hour >= 9 && hour < (dayOfWeek === 6 ? 21 : 20));

  return (
    <section className="py-20 md:py-28 px-6 md:px-20" style={{ background: 'var(--bg-section)' }}>
      <SectionHeading label="Find Us" title="Visit Lumière" />
      <div className="max-w-[1000px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
        <FadeUp>
          <div className="overflow-hidden" style={{ borderRadius: '24px', boxShadow: 'var(--shadow-card)' }}>
            <iframe src="https://maps.google.com/maps?q=Bandra+West+Mumbai&output=embed" width="100%" height="320"
              className="w-full" style={{ border: 'none', filter: 'sepia(0.15) brightness(0.97) contrast(1.03)' }} loading="lazy" allowFullScreen title="Lumière Salon Location" />
          </div>
        </FadeUp>
        <FadeUp delay={0.1}>
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: isOpen ? '#6A9B55' : 'var(--clay)' }} />
              <span className="font-body text-[13px]" style={{ color: isOpen ? '#6A9B55' : 'var(--clay)', fontWeight: 500 }}>
                {isOpen ? 'Open Now' : 'Closed'}
              </span>
            </div>
            <div className="flex items-start gap-3">
              <MapPin size={18} className="shrink-0 mt-0.5" style={{ color: 'var(--text-muted)' }} />
              <span className="font-body text-[14px]" style={{ color: 'var(--ink-dark)', fontWeight: 400 }}>42 Hill Road, Bandra West, Mumbai 400050</span>
            </div>
            <a href="tel:+919876543210" className="flex items-center gap-3 min-h-[44px]">
              <Phone size={18} style={{ color: 'var(--text-muted)' }} />
              <span className="font-body text-[14px]" style={{ color: 'var(--ink-dark)', fontWeight: 400 }}>+91 98765 43210</span>
            </a>
            <a href="mailto:hello@lumiereatelier.in" className="flex items-center gap-3 min-h-[44px]">
              <Mail size={18} style={{ color: 'var(--text-muted)' }} />
              <span className="font-body text-[14px]" style={{ color: 'var(--ink-dark)', fontWeight: 400 }}>hello@lumiereatelier.in</span>
            </a>
            <div className="pt-4 border-t" style={{ borderColor: 'var(--clay-border)' }}>
              <div className="flex items-center gap-2 mb-3">
                <Clock size={14} style={{ color: 'var(--text-muted)' }} />
                <span className="font-body text-[10px] tracking-[3px] uppercase" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Business Hours</span>
              </div>
              {hours.map(h => (
                <div key={h.day} className="flex justify-between py-1.5">
                  <span className="font-body text-[13px]" style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>{h.day}</span>
                  <span className="font-body text-[13px]" style={{ color: 'var(--ink-dark)', fontWeight: 500 }}>{h.time}</span>
                </div>
              ))}
            </div>
            <a href="https://wa.me/919876543210?text=Hi%2C+I+want+to+book+an+appointment" target="_blank" rel="noopener noreferrer"
              className="btn-lift flex items-center justify-center gap-2 w-full py-3 rounded-full min-h-[48px] font-body text-[11px] tracking-[0.22em] uppercase"
              style={{ backgroundColor: '#25D366', color: '#fff', fontWeight: 600 }}>
              <MessageCircle size={18} /> Chat on WhatsApp
            </a>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
