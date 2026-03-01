import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import heroImage from '@/assets/hero-salon.jpg';

export default function HeroSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative flex items-center overflow-hidden" style={{ zIndex: 1, minHeight: 'min(90vh, 820px)' }}>
      {/* Background image */}
      <div className="absolute inset-0" style={{ zIndex: 1 }}>
        <img
          src={heroImage}
          alt="LUMIÈRE Atelier — premium unisex salon interior"
          className={`w-full h-full object-cover ${shouldReduceMotion ? '' : 'hero-zoom'}`}
        />
      </div>

      {/* Light beige overlay */}
      <div
        className="absolute inset-0"
        style={{ zIndex: 2, background: 'linear-gradient(to right, rgba(242,232,220,0.85), rgba(242,232,220,0.55))' }}
      />

      {/* Hero content */}
      <div className="max-w-[1200px] mx-auto w-full px-5 sm:px-6 md:px-20 py-16 md:py-24 relative" style={{ zIndex: 3 }}>
        <div style={{ maxWidth: 680 }}>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="font-body uppercase mb-6"
            style={{ fontSize: 11, letterSpacing: '4px', color: '#A47148', fontWeight: 500 }}
          >
            Premium Unisex Salon
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="font-headline"
            style={{
              fontSize: 'clamp(46px, 10vw, 100px)',
              lineHeight: 1.05,
              fontWeight: 500,
              color: '#2F211A',
              letterSpacing: '-0.01em',
            }}
          >
            Refined
            <br />
            Beauty.
            <br />
            <span className="category-heading" style={{ WebkitTextFillColor: 'transparent' }}>Elevated Craft.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="font-body"
            style={{ fontSize: 18, lineHeight: 1.75, color: '#2F211A', fontWeight: 500, marginTop: 24, maxWidth: 480 }}
          >
            Premium unisex salon experience crafted with precision.
          </motion.p>

          {/* Trust line */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45, duration: 0.5 }}
            className="font-body"
            style={{ fontSize: 12, color: '#6C5A50', fontWeight: 500, marginTop: 32, marginBottom: 36 }}
          >
            4.9 ★ &nbsp;|&nbsp; 5,000+ Clients &nbsp;|&nbsp; Est. 2008
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col sm:flex-row gap-3 max-w-[400px]"
          >
            <Link
              to="/book"
              className="hero-btn-primary font-body uppercase text-center rounded-full"
              style={{
                fontSize: 11,
                letterSpacing: '0.14em',
                fontWeight: 600,
                padding: '14px 32px',
                backgroundColor: '#A47148',
                color: '#F2E8DC',
                minWidth: 180,
                transition: 'transform 0.3s ease, background-color 0.3s ease, box-shadow 0.3s ease',
              }}
            >
              Book Appointment
            </Link>
            <button
              onClick={() => document.getElementById('main-categories')?.scrollIntoView({ behavior: 'smooth' })}
              className="hero-btn-ghost font-body uppercase text-center rounded-full"
              style={{
                fontSize: 11,
                letterSpacing: '0.14em',
                fontWeight: 500,
                padding: '14px 32px',
                border: '1px solid #2F211A',
                color: '#2F211A',
                minWidth: 180,
                cursor: 'pointer',
                background: 'transparent',
                transition: 'transform 0.3s ease, background-color 0.3s ease, color 0.3s ease, box-shadow 0.3s ease',
              }}
            >
              Explore Services
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
