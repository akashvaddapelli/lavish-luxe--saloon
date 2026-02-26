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
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      className="relative rounded-[24px] p-5 md:p-6 transition-shadow duration-300"
      style={{ backgroundColor: 'var(--bg-surface)', boxShadow: 'var(--shadow-card)' }}
    >
      {isPopular && (
        <span className="absolute -top-2 right-5 font-body text-[11px] px-3 py-1 rounded-full"
          style={{ backgroundColor: 'var(--sage)', color: 'var(--text-primary)' }}>
          Popular
        </span>
      )}

      {icon && <span className="text-2xl mb-3 block">{icon}</span>}

      <h3 className="font-display text-[20px] md:text-[22px] leading-tight mb-2" style={{ color: 'var(--text-primary)' }}>
        {name}
      </h3>

      <div className="flex items-center gap-3 mb-4">
        <span className="font-display text-[22px]" style={{ color: 'var(--text-primary)' }}>
          ₹{price.toLocaleString('en-IN')}
        </span>
        <span className="flex items-center gap-1 font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>
          <Clock size={13} /> {duration} min
        </span>
      </div>

      <Link
        to={`/book${categorySlug ? `?service=${encodeURIComponent(name)}` : ''}`}
        className="inline-flex font-body text-[13px] px-5 py-2.5 rounded-full transition-all duration-200 hover:scale-[1.015]"
        style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-primary)' }}
      >
        Book Now
      </Link>
    </motion.div>
  );
}
