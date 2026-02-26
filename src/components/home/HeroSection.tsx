import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import heroImage from '@/assets/hero-salon.jpg';

export default function HeroSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative min-h-[100dvh] flex items-center overflow-hidden">
      <div className="max-w-[1200px] mx-auto w-full px-4 md:px-8 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center pt-24 md:pt-0">
        {/* Left — Text */}
        <div className="order-2 md:order-1">
          <motion.h1
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="font-display font-light text-[40px] md:text-[64px] leading-[1.08] mb-6"
            style={{ color: 'var(--text-primary)' }}
          >
            Your Glow.{' '}
            <br className="hidden md:block" />
            Your Way.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.45 }}
            className="font-body text-[16px] md:text-[17px] leading-relaxed max-w-md mb-4"
            style={{ color: 'var(--text-secondary)' }}
          >
            Premium hair, skin, nails, and spa services — crafted for those who deserve nothing less.
          </motion.p>

          {/* Trust line */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.45 }}
            className="font-body text-[13px] mb-8"
            style={{ color: 'var(--text-muted)' }}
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
              className="font-body text-[14px] px-8 py-3.5 rounded-full text-center transition-all duration-200 hover:scale-[1.015] min-w-[180px]"
              style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-primary)' }}
            >
              Book Appointment
            </Link>
            <Link
              to="/services"
              className="font-body text-[14px] px-8 py-3.5 rounded-full border text-center transition-all duration-200 hover:scale-[1.015] min-w-[180px]"
              style={{ borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
            >
              View Services
            </Link>
          </motion.div>
        </div>

        {/* Right — Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="order-1 md:order-2"
        >
          <div className="aspect-[3/4] md:aspect-[4/5] rounded-[24px] overflow-hidden">
            <img
              src={heroImage}
              alt="LUXE Salon — premium grooming experience"
              className="w-full h-full object-cover"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
