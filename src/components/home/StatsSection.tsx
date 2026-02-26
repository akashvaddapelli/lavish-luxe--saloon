import { useEffect, useRef, useState } from 'react';
import FadeUp from '../ui/FadeUp';

const stats = [
  { value: 15000, suffix: '+', label: 'Happy Clients' },
  { value: 8, suffix: '', label: 'Service Categories' },
  { value: 6, suffix: '+', label: 'Expert Stylists' },
  { value: 17, suffix: '', label: 'Years of Excellence' },
];

function AnimatedCounter({ value, suffix, duration = 2000 }: { value: number; suffix: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const start = performance.now();
          const animate = (now: number) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * value));
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value, duration]);

  return (
    <span ref={ref} className="font-display font-semibold text-[36px] md:text-[48px]" style={{ color: 'var(--gold)' }}>
      {count.toLocaleString('en-IN')}{suffix}
    </span>
  );
}

export default function StatsSection() {
  return (
    <section className="py-10 md:py-16 px-4 border-y" style={{ borderColor: 'var(--gold-border)', backgroundColor: 'var(--bg-card)' }}>
      <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
        {stats.map((stat, i) => (
          <FadeUp key={stat.label} delay={i * 0.08} className="text-center">
            <AnimatedCounter value={stat.value} suffix={stat.suffix} />
            <span className="font-caption text-[11px] md:text-[12px] uppercase tracking-[2px] block mt-1" style={{ color: 'var(--text-muted)' }}>
              {stat.label}
            </span>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}
