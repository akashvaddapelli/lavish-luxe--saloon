'use client';
import { useEffect, useState } from 'react';

const CONFETTI_COLORS = ['#D4AF37', '#C9A66B', '#F3E5C0', '#FFF8E7', '#B8935A'];
const PARTICLE_COUNT = 14;
const VISIBLE_DURATION = 1500;

interface Piece {
  id: number;
  tx: number;
  ty: number;
  color: string;
  delay: number;
  duration: number;
  width: number;
  height: number;
  rotate: number;
}

function createPieces(): Piece[] {
  return Array.from({ length: PARTICLE_COUNT }, (_, id) => {
    const angle = (id / PARTICLE_COUNT) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
    const distance = 46 + Math.random() * 48;
    return {
      id,
      tx: Math.cos(angle) * distance,
      ty: Math.sin(angle) * distance,
      color: CONFETTI_COLORS[id % CONFETTI_COLORS.length],
      delay: Math.random() * 0.15,
      duration: 0.85 + Math.random() * 0.35,
      width: 4 + Math.random() * 2,
      height: 7 + Math.random() * 5,
      rotate: (Math.random() - 0.5) * 540,
    };
  });
}

// A small, premium confetti burst radiating from the checkmark — not a full
// screen of falling rain — kept brief and subtle to match a luxury tone.
export default function SuccessConfetti() {
  const [pieces, setPieces] = useState<Piece[] | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setPieces(createPieces());
    const hideTimer = setTimeout(() => setPieces(null), VISIBLE_DURATION);
    return () => clearTimeout(hideTimer);
  }, []);

  if (!pieces) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-10" aria-hidden="true">
      {pieces.map(p => (
        <span
          key={p.id}
          className="success-confetti-piece"
          style={{
            backgroundColor: p.color,
            width: p.width,
            height: p.height,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            ['--tx' as any]: `${p.tx}px`,
            ['--ty' as any]: `${p.ty}px`,
            ['--rotate' as any]: `${p.rotate}deg`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
