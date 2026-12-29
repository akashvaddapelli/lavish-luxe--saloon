'use client';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

interface Props {
  stylists: any[] | undefined;
  selectedStylistId: string | null;
  onSelect: (id: string | null) => void;
}

export default function StylistStep({ stylists, selectedStylistId, onSelect }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      <h2 className="font-display text-3xl md:text-4xl mb-2" style={{ color: 'var(--text-primary)' }}>
        Choose a Stylist
      </h2>
      <p className="font-body text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
        Select a preferred artist or go with any available
      </p>

      <button
        onClick={() => onSelect(null)}
        className="w-full text-left p-4 rounded-xl border-2 transition-all mb-3 min-h-[64px]"
        style={{
          backgroundColor: selectedStylistId === null ? 'var(--clay-subtle)' : 'var(--bg-surface)',
          borderColor: selectedStylistId === null ? 'var(--clay)' : 'var(--border-default)',
        }}
      >
        <span className="font-body text-sm block" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
          Any Available Stylist
        </span>
        <span className="font-body text-xs" style={{ color: 'var(--text-secondary)' }}>
          We&apos;ll assign the best match for you
        </span>
      </button>

      <div className="space-y-2">
        {stylists?.map((stylist) => {
          const isSelected = selectedStylistId === stylist.id;
          return (
            <button
              key={stylist.id}
              onClick={() => onSelect(stylist.id)}
              className="w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-4 min-h-[72px]"
              style={{
                backgroundColor: isSelected ? 'var(--clay-subtle)' : 'var(--bg-surface)',
                borderColor: isSelected ? 'var(--clay)' : 'var(--border-default)',
              }}
            >
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 overflow-hidden"
                style={{ backgroundColor: 'var(--clay-subtle)', border: '1px solid var(--clay-border)' }}
              >
                {stylist.avatarUrl ? (
                  <img src={stylist.avatarUrl} alt={stylist.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-display text-xl" style={{ color: 'var(--clay)' }}>
                    {stylist.name.charAt(0)}
                  </span>
                )}
              </div>
              <div className="flex-1">
                <span className="font-body text-sm block" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                  {stylist.name}
                </span>
                <span className="font-body text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {stylist.role}
                </span>
              </div>
              {stylist.rating && (
                <div className="flex items-center gap-1 shrink-0">
                  <Star size={12} fill="currentColor" style={{ color: 'var(--clay)' }} />
                  <span className="font-body text-xs" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                    {Number(stylist.rating).toFixed(1)}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
