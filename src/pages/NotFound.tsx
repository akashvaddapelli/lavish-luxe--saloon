import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <span className="font-logo text-[22px] tracking-[4px] block mb-8" style={{ color: 'var(--cream)' }}>LUXE</span>
        <h1 className="font-display italic font-light text-[72px] md:text-[120px] leading-none mb-4" style={{ color: 'var(--text-muted)' }}>404</h1>
        <p className="font-body text-[16px] mb-2" style={{ color: 'var(--cream)', fontWeight: 300 }}>This page doesn't exist</p>
        <p className="font-body text-[14px] mb-8" style={{ color: 'var(--text-muted)', fontWeight: 300 }}>The page you're looking for may have been moved or removed.</p>
        <Link to="/" className="font-body text-[11px] tracking-[3px] uppercase px-8 py-3.5 rounded-full inline-block transition-all hover:scale-[1.015]"
          style={{ background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))', color: 'var(--text-on-sage)', fontWeight: 400 }}>Go Home</Link>
      </motion.div>
    </div>
  );
}
