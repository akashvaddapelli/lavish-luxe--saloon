import { Link } from 'react-router-dom';
import { Phone } from 'lucide-react';
import FadeUp from '../ui/FadeUp';

export default function CTASection() {
  return (
    <section className="py-16 md:py-24 px-4 text-center" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      <FadeUp>
        <span className="font-caption text-[11px] uppercase tracking-[3px] block mb-4" style={{ color: 'var(--gold)' }}>
          Ready to Glow?
        </span>
        <h2 className="font-display italic font-light text-[36px] md:text-[56px] leading-tight mb-4" style={{ color: 'var(--text-primary)' }}>
          Your Transformation Awaits
        </h2>
        <p className="font-body text-[15px] md:text-[16px] max-w-lg mx-auto mb-8" style={{ color: 'var(--text-secondary)' }}>
          Book your appointment today and experience the LUXE difference — where every detail is perfection.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/book"
            className="font-logo text-[12px] uppercase tracking-[2px] px-8 py-3.5 rounded-full relative overflow-hidden min-w-[200px]"
            style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}
          >
            <span className="relative z-10">Book Appointment</span>
            <span className="absolute inset-0" style={{
              background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.18) 50%, transparent 80%)',
              backgroundSize: '250% 100%',
              animation: 'btnShimmer 3.5s ease infinite',
            }} />
          </Link>
          <a
            href="tel:+919876543210"
            className="font-logo text-[12px] uppercase tracking-[2px] px-8 py-3.5 rounded-full border flex items-center gap-2 min-w-[200px] justify-center"
            style={{ borderColor: 'var(--gold-border-strong)', color: 'var(--gold)' }}
          >
            <Phone size={14} /> Call Us
          </a>
        </div>
      </FadeUp>
    </section>
  );
}
