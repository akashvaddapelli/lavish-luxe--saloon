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
      {phase !== 'exit' ? null : null}
      <motion.div
        key="splash"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        animate={phase === 'exit' ? { opacity: 0, scale: 1.05 } : { opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-0 flex flex-col items-center justify-center"
        style={{ backgroundColor: 'var(--bg-primary)', zIndex: 99999 }}
      >
        {/* Gold line expanding */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="w-16 h-[1px] mb-6 origin-center"
          style={{ backgroundColor: 'var(--gold)' }}
        />

        {/* Logo */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="font-logo text-[32px] md:text-[48px] font-semibold tracking-[8px] md:tracking-[12px]"
          style={{ color: 'var(--gold)' }}
        >
          ✦ LUXE
        </motion.h1>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={phase === 'tagline' || phase === 'exit' ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="font-caption text-[10px] md:text-[11px] uppercase tracking-[3px] mt-3"
          style={{ color: 'var(--text-muted)' }}
        >
          GROOMING ATELIER · EST. 2008
        </motion.p>

        {/* Bottom line */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.6, duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="w-16 h-[1px] mt-6 origin-center"
          style={{ backgroundColor: 'var(--gold)' }}
        />
      </motion.div>
    </AnimatePresence>
  );
}
