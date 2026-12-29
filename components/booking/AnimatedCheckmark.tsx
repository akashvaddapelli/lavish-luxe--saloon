'use client';
import { motion } from 'framer-motion';

interface Props {
  size?: number;
  reduceMotion?: boolean;
}

export default function AnimatedCheckmark({ size = 40, reduceMotion = false }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 52 52" fill="none" aria-hidden="true">
      <motion.circle
        cx="26"
        cy="26"
        r="24"
        stroke="var(--clay)"
        strokeWidth="2"
        initial={{ pathLength: reduceMotion ? 1 : 0, opacity: reduceMotion ? 1 : 0.7 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
      />
      <motion.path
        d="M15 27l7 7 15-15"
        stroke="var(--success-text)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: reduceMotion ? 1 : 0, opacity: reduceMotion ? 1 : 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.45, delay: reduceMotion ? 0 : 0.5, ease: [0.65, 0, 0.35, 1] }}
      />
    </svg>
  );
}
