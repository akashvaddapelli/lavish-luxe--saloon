import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import heroImage from '@/assets/hero-salon.jpg';

export default function HeroSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative min-h-[100dvh] flex items-center overflow-hidden">
      {/* Background image with overlay */}
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="LUXE Salon — premium grooming experience"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, var(--bg-primary) 0%, rgba(9,16,13,0.85) 50%, rgba(9,16,13,0.6) 100%)' }} />
      </div>

      <div className="max-w-[1200px] mx-auto w-full px-4 md:px-8 relative z-10 pt-24 md:pt-0">
        <div className="max-w-xl">
          <motion.h1
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="font-display italic font-light text-[44px] md:text-[72px] leading-[1.05] mb-6"
          >
            <span style={{ color: 'var(--sage)' }}>For Her.</span>
            <br />
            <span style={{ color: 'var(--blush)' }}>For Him.</span>
            <br />
            <span className="font-display italic" style={{ color: 'var(--cream)' }}>For Everyone.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.45 }}
            className="font-body text-[15px] md:text-[16px] leading-relaxed max-w-md mb-4"
            style={{ color: 'var(--text-secondary)', fontWeight: 300 }}
          >
            Premium hair, skin, nails, and spa services — crafted for those who deserve nothing less.
          </motion.p>

          {/* Trust line */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.45 }}
            className="font-body text-[12px] mb-8"
            style={{ color: 'var(--text-muted)', fontWeight: 300 }}
          >
            4.9 ★ &nbsp;|&nbsp; 5,000+ Clients &nbsp;|&nbsp; Est. 2008
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.45 }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <Link
              to="/book"
              className="font-body text-[11px] tracking-[3px] uppercase px-8 py-3.5 rounded-full text-center transition-all duration-200 hover:scale-[1.015] min-w-[180px]"
              style={{ background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))', color: 'var(--text-on-sage)', fontWeight: 400 }}
            >
              Book Appointment
            </Link>
            <Link
              to="/services"
              className="font-body text-[11px] tracking-[3px] uppercase px-8 py-3.5 rounded-full border text-center transition-all duration-200 hover:scale-[1.015] min-w-[180px]"
              style={{ borderColor: 'var(--sage-border)', color: 'var(--cream)', fontWeight: 300 }}
            >
              Explore Services
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
