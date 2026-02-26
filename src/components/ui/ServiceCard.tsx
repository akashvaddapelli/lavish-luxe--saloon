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
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      className="relative rounded-xl p-5 md:p-6 border transition-shadow duration-300 group"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--gold-border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {isPopular && (
        <span
          className="badge-popular absolute -top-2 right-4 font-caption text-[10px] uppercase tracking-[1.5px] px-3 py-1 rounded-full"
          style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}
        >
          Popular
        </span>
      )}

      {icon && (
        <span className="text-2xl mb-3 block group-hover:animate-[iconBounce_0.6s_ease] group-active:animate-[iconBounce_0.6s_ease]">
          {icon}
        </span>
      )}

      <h3
        className="font-display text-[20px] md:text-[24px] leading-tight mb-2"
        style={{ color: 'var(--text-primary)' }}
      >
        {name}
      </h3>

      <div className="flex items-center gap-3 mb-4">
        <span className="font-display font-semibold text-[22px] md:text-[26px]" style={{ color: 'var(--gold)' }}>
          ₹{price.toLocaleString('en-IN')}
        </span>
        <span className="flex items-center gap-1 font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>
          <Clock size={13} /> {duration} min
        </span>
      </div>

      <Link
        to={`/book${categorySlug ? `?service=${encodeURIComponent(name)}` : ''}`}
        className="inline-flex font-logo text-[10px] uppercase tracking-[2px] px-5 py-2.5 rounded-full relative overflow-hidden transition-all"
        style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}
      >
        <span className="relative z-10">Book Now</span>
        <span className="absolute inset-0" style={{
          background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.18) 50%, transparent 80%)',
          backgroundSize: '250% 100%',
          animation: 'btnShimmer 3.5s ease infinite',
        }} />
      </Link>
    </motion.div>
  );
}
