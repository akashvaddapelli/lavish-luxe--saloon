import { Link } from 'react-router-dom';
import { Phone } from 'lucide-react';
import FadeUp from '../ui/FadeUp';

export default function CTASection() {
  return (
    <section className="py-16 md:py-24 px-4 text-center">
      <FadeUp>
        <h2 className="font-display font-light text-[36px] md:text-[52px] leading-tight mb-4" style={{ color: 'var(--text-primary)' }}>
          Your Transformation Awaits
        </h2>
        <p className="font-body text-[15px] md:text-[16px] max-w-lg mx-auto mb-8" style={{ color: 'var(--text-secondary)' }}>
          Book your appointment today and experience the LUXE difference — where every detail is perfection.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/book"
            className="font-body text-[14px] px-8 py-3.5 rounded-full transition-all duration-200 hover:scale-[1.015] min-w-[200px]"
            style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-primary)' }}
          >
            Book Appointment
          </Link>
          <a
            href="tel:+919876543210"
            className="font-body text-[14px] px-8 py-3.5 rounded-full border flex items-center gap-2 min-w-[200px] justify-center transition-all duration-200 hover:scale-[1.015]"
            style={{ borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
          >
            <Phone size={14} /> Call Us
          </a>
        </div>
      </FadeUp>
    </section>
  );
}
