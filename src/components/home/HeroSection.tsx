import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import heroImage from '@/assets/hero-salon.jpg';

export default function HeroSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative min-h-[100dvh] flex items-center overflow-hidden">
      {/* Background image with warm overlay */}
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="LUXE Atelier — premium unisex salon interior"
          className={`w-full h-full object-cover ${shouldReduceMotion ? '' : 'hero-zoom'}`}
        />
      </div>

      <div className="max-w-[1200px] mx-auto w-full px-6 md:px-20 relative z-10 pt-24 md:pt-0">
        <div className="max-w-xl">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="font-body text-[11px] tracking-[4px] uppercase mb-6"
            style={{ color: 'var(--clay)', fontWeight: 500 }}
          >
            Premium Unisex Salon
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="font-headline leading-[1.05] mb-6"
            style={{ fontSize: 'clamp(52px, 6vw, 90px)', color: 'var(--ink-dark)', fontWeight: 600, letterSpacing: '-0.01em' }}
          >
            Modern
            <br />
            Grooming
            <br />
            <span style={{ color: 'var(--clay)' }}>Atelier</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="font-body text-[16px] md:text-[17px] leading-[1.75] max-w-md mb-4"
            style={{ color: 'var(--text-secondary)', fontWeight: 500 }}
          >
            Premium unisex salon experience crafted with precision.
          </motion.p>

          {/* Trust line */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45, duration: 0.5 }}
            className="font-body text-[12px] mb-10"
            style={{ color: 'var(--text-muted)', fontWeight: 500 }}
          >
            4.9 ★ &nbsp;|&nbsp; 5,000+ Clients &nbsp;|&nbsp; Est. 2008
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.5 }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <Link
              to="/book"
              className="btn-lift font-body text-[11px] tracking-[0.14em] uppercase px-8 py-3.5 rounded-full text-center min-w-[180px]"
              style={{ backgroundColor: '#A47148', color: '#F2E8DC', fontWeight: 600 }}
            >
              Book Appointment
            </Link>
            <Link
              to="/services"
              className="btn-lift font-body text-[11px] tracking-[0.14em] uppercase px-8 py-3.5 rounded-full border text-center min-w-[180px]"
              style={{ borderColor: 'rgba(164,113,72,0.30)', color: '#2F211A', fontWeight: 500 }}
            >
              Explore Services
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
