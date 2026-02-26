import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <span className="font-logo text-[22px] font-semibold tracking-[5px] block mb-8" style={{ color: 'var(--gold)' }}>✦ LUXE</span>
        <h1 className="font-display italic font-light text-[72px] md:text-[120px] leading-none mb-4" style={{ color: 'var(--gold)' }}>404</h1>
        <p className="font-body text-[16px] mb-2" style={{ color: 'var(--text-primary)' }}>This page doesn't exist</p>
        <p className="font-body text-[14px] mb-8" style={{ color: 'var(--text-muted)' }}>The page you're looking for may have been moved or removed.</p>
        <Link
          to="/"
          className="font-logo text-[12px] uppercase tracking-[2px] px-8 py-3.5 rounded-full relative overflow-hidden inline-block"
          style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}
        >
          <span className="relative z-10">Go Home</span>
          <span className="absolute inset-0" style={{
            background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.18) 50%, transparent 80%)',
            backgroundSize: '250% 100%',
            animation: 'btnShimmer 3.5s ease infinite',
          }} />
        </Link>
      </motion.div>
    </div>
  );
}
