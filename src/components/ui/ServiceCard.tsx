import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ServiceCardProps {
  name: string;
  price: number;
  duration: number;
  isPopular?: boolean;
  icon?: string;
  categorySlug?: string;
}

export default function ServiceCard({ name, price, duration, isPopular, icon, categorySlug }: ServiceCardProps) {
  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.02 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="relative glass-card p-5 md:p-6 service-card-premium"
    >
      {isPopular && (
        <span className="absolute -top-2 right-5 font-body text-[10px] tracking-[2px] uppercase px-3 py-1 rounded-full"
          style={{ backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)', fontWeight: 500 }}>
          Popular
        </span>
      )}

      <h3 className="font-display text-[20px] md:text-[22px] leading-tight mb-2" style={{ color: 'var(--ink-dark)', fontWeight: 500 }}>
        {name}
      </h3>

      <div className="flex items-center gap-3 mb-4">
        <span className="font-headline text-[22px]" style={{ color: 'var(--clay)', fontWeight: 600 }}>
          ₹{price.toLocaleString('en-IN')}
        </span>
        <span className="flex items-center gap-1 font-body text-[12px]" style={{ color: 'var(--text-muted)', fontWeight: 300 }}>
          <Clock size={13} /> {duration} min
        </span>
      </div>

      <Link
        to={`/book${categorySlug ? `?service=${encodeURIComponent(name)}` : ''}`}
        className="btn-premium inline-flex font-body text-[11px] tracking-[0.14em] uppercase px-5 py-2.5 rounded-full"
        style={{ backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)', fontWeight: 500 }}
      >
        Book Now
      </Link>
    </motion.div>
  );
}
