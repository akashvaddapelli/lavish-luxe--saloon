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
    <span ref={ref} className="font-headline text-[36px] md:text-[48px]" style={{ color: 'var(--ink-dark)', fontWeight: 600 }}>
      {count.toLocaleString('en-IN')}{suffix}
    </span>
  );
}

export default function StatsSection() {
  return (
    <section className="py-12 md:py-20 px-6 border-y" style={{ borderColor: 'var(--clay-border)' }}>
      <div className="max-w-[1200px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
        {stats.map((stat, i) => (
          <FadeUp key={stat.label} delay={i * 0.06} className="text-center">
            <AnimatedCounter value={stat.value} suffix={stat.suffix} />
            <span className="font-body text-[10px] tracking-[3px] uppercase block mt-1" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
              {stat.label}
            </span>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}
