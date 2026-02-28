import { Link } from 'react-router-dom';
import { Phone } from 'lucide-react';
import FadeUp from '../ui/FadeUp';

export default function CTASection() {
  return (
    <section className="py-20 md:py-28 px-6 text-center" style={{ background: 'var(--bg-section)' }}>
      <FadeUp>
        <h2 className="font-headline leading-tight mb-5" style={{ color: 'var(--ink-dark)', fontSize: 'clamp(30px, 4vw, 52px)', fontWeight: 600 }}>
          Your Transformation Awaits
        </h2>
        <p className="font-body text-[16px] md:text-[17px] max-w-lg mx-auto mb-10 leading-[1.75]" style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>
          Book your appointment today and experience the Lumière difference — where every detail is perfection.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/book"
            className="btn-lift font-body text-[11px] tracking-[0.22em] uppercase px-8 py-3.5 rounded-full min-w-[200px]"
            style={{ backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)', fontWeight: 600 }}
          >
            Book Appointment
          </Link>
          <a
            href="tel:+919876543210"
            className="btn-lift font-body text-[11px] tracking-[0.22em] uppercase px-8 py-3.5 rounded-full border flex items-center gap-2 min-w-[200px] justify-center"
            style={{ borderColor: 'var(--clay-border-strong)', color: 'var(--ink-dark)', fontWeight: 500 }}
          >
            <Phone size={14} /> Call Us
          </a>
        </div>
      </FadeUp>
    </section>
  );
}
