import { Link } from 'react-router-dom';
import { Phone } from 'lucide-react';
import FadeUp from '../ui/FadeUp';

export default function CTASection() {
  return (
    <section className="py-16 md:py-24 px-4 text-center">
      <FadeUp>
        <h2 className="font-display italic font-light text-[36px] md:text-[52px] leading-tight mb-4" style={{ color: 'var(--cream)' }}>
          Your Transformation Awaits
        </h2>
        <p className="font-body text-[15px] md:text-[16px] max-w-lg mx-auto mb-8" style={{ color: 'var(--text-secondary)', fontWeight: 300 }}>
          Book your appointment today and experience the LUXE difference — where every detail is perfection.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/book"
            className="font-body text-[11px] tracking-[3px] uppercase px-8 py-3.5 rounded-full transition-all duration-200 hover:scale-[1.015] min-w-[200px]"
            style={{ background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))', color: 'var(--text-on-sage)', fontWeight: 400 }}
          >
            Book Appointment
          </Link>
          <a
            href="tel:+919876543210"
            className="font-body text-[11px] tracking-[3px] uppercase px-8 py-3.5 rounded-full border flex items-center gap-2 min-w-[200px] justify-center transition-all duration-200 hover:scale-[1.015]"
            style={{ borderColor: 'var(--sage-border)', color: 'var(--cream)', fontWeight: 300 }}
          >
            <Phone size={14} /> Call Us
          </a>
        </div>
      </FadeUp>
    </section>
  );
}
