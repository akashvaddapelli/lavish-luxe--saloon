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
      className="relative glass-card p-5 md:p-6 transition-shadow duration-300"
    >
      {isPopular && (
        <span className="absolute -top-2 right-5 font-body text-[10px] tracking-[1px] uppercase px-3 py-1 rounded-full"
          style={{ background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))', color: 'var(--text-on-sage)', fontWeight: 400 }}>
          Popular
        </span>
      )}

      {icon && <span className="text-2xl mb-3 block">{icon}</span>}

      <h3 className="font-display italic text-[20px] md:text-[22px] leading-tight mb-2" style={{ color: 'var(--cream)' }}>
        {name}
      </h3>

      <div className="flex items-center gap-3 mb-4">
        <span className="font-display text-[22px]" style={{ color: 'var(--sage)', fontWeight: 600 }}>
          ₹{price.toLocaleString('en-IN')}
        </span>
        <span className="flex items-center gap-1 font-body text-[12px]" style={{ color: 'var(--text-muted)', fontWeight: 300 }}>
          <Clock size={13} /> {duration} min
        </span>
      </div>

      <Link
        to={`/book${categorySlug ? `?service=${encodeURIComponent(name)}` : ''}`}
        className="inline-flex font-body text-[11px] tracking-[2px] uppercase px-5 py-2.5 rounded-full transition-all duration-200 hover:scale-[1.015]"
        style={{ background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))', color: 'var(--text-on-sage)', fontWeight: 400 }}
      >
        Book Now
      </Link>
    </motion.div>
  );
}
