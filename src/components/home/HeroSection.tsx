import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import heroImage from '@/assets/hero-salon.jpg';

export default function HeroSection() {
  const shouldReduceMotion = useReducedMotion();

  const words = ['Your', 'Glow.', 'Your', 'Way.', '✦'];

  return (
    <section className="relative h-[100dvh] flex items-center justify-center overflow-hidden">
      {/* Background Image with Ken Burns */}
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="LUXE Salon interior with warm golden lighting"
          className="w-full h-full object-cover"
          style={{
            animation: shouldReduceMotion ? 'none' : 'kenBurns 20s ease-in-out infinite',
          }}
        />
        {/* Overlay */}
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(to bottom, rgba(12,10,8,0.6) 0%, rgba(12,10,8,0.75) 50%, rgba(12,10,8,0.95) 100%)',
        }} />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-4 max-w-3xl mx-auto">
        {/* Tagline */}
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="font-caption text-[11px] md:text-[12px] uppercase tracking-[4px] block mb-6"
          style={{ color: 'var(--gold)' }}
        >
          EST. 2008 · GROOMING ATELIER
        </motion.span>

        {/* Hero Headline — word-by-word fade */}
        <h1 className="font-display italic font-light text-[42px] md:text-[80px] leading-[1.05] md:leading-[0.95] mb-6">
          {words.map((word, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.5 + i * 0.1,
                duration: shouldReduceMotion ? 0.1 : 0.5,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="inline-block mr-3 md:mr-4"
              style={{ color: word === '✦' ? 'var(--gold)' : 'var(--text-primary)' }}
            >
              {word}
            </motion.span>
          ))}
        </h1>

        {/* Sub-headline */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.5 }}
          className="font-body font-light text-[15px] md:text-[17px] leading-relaxed max-w-md mx-auto mb-8"
          style={{ color: 'var(--text-secondary)' }}
        >
          Premium hair, skin, nails, and spa services — crafted for those who deserve nothing less.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3, duration: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link
            to="/book"
            className="font-logo text-[12px] uppercase tracking-[2px] px-8 py-3.5 rounded-full relative overflow-hidden transition-all min-w-[180px] text-center"
            style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}
          >
            <span className="relative z-10">Book Appointment</span>
            <span className="absolute inset-0" style={{
              background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.18) 50%, transparent 80%)',
              backgroundSize: '250% 100%',
              animation: 'btnShimmer 3.5s ease infinite',
            }} />
          </Link>
          <Link
            to="/services"
            className="font-logo text-[12px] uppercase tracking-[2px] px-8 py-3.5 rounded-full border transition-colors min-w-[180px] text-center"
            style={{ borderColor: 'var(--gold-border-strong)', color: 'var(--gold)' }}
          >
            Explore Services
          </Link>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="font-caption text-[10px] uppercase tracking-[2px]" style={{ color: 'var(--text-muted)' }}>
          Scroll
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <ChevronDown size={16} style={{ color: 'var(--gold)' }} />
        </motion.div>
      </motion.div>
    </section>
  );
}
