import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState<'logo' | 'tagline' | 'exit'>('logo');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('tagline'), 1200);
    const t2 = setTimeout(() => setPhase('exit'), 2600);
    const t3 = setTimeout(onComplete, 3200);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onComplete]);

  return (
    <AnimatePresence>
      <motion.div
        key="splash"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        animate={phase === 'exit' ? { opacity: 0, scale: 1.05 } : { opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-0 flex flex-col items-center justify-center"
        style={{ backgroundColor: 'var(--bg-primary)', zIndex: 99999 }}
      >
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="w-16 h-[1px] mb-6 origin-center"
          style={{ backgroundColor: 'var(--sage)' }}
        />

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="font-logo text-[36px] md:text-[52px] tracking-[4px]"
          style={{ color: 'var(--cream)' }}
        >
          LUXE
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={phase === 'tagline' || phase === 'exit' ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="font-body text-[9px] uppercase tracking-[4px] mt-3"
          style={{ color: 'var(--text-muted)', fontWeight: 100 }}
        >
          GROOMING ATELIER · EST. 2008
        </motion.p>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.6, duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="w-16 h-[1px] mt-6 origin-center"
          style={{ backgroundColor: 'var(--sage)' }}
        />
      </motion.div>
    </AnimatePresence>
  );
}
