'use client';
import { useMemo } from 'react';
import { addDays, isSameDay, format } from 'date-fns';
import { motion } from 'framer-motion';

interface Props {
  selectedDate: Date;
  onDateSelect: (d: Date) => void;
}

export default function DateStep({ selectedDate, onDateSelect }: Props) {
  const dateOptions = useMemo(() => Array.from({ length: 21 }, (_, i) => addDays(new Date(), i)), []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      <h2 className="font-display text-3xl md:text-4xl mb-2" style={{ color: 'var(--text-primary)' }}>
        Pick a Date
      </h2>
      <p className="font-body text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>
        Choose your preferred appointment date
      </p>

      <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
        {dateOptions.map(date => {
          const isSelected = isSameDay(selectedDate, date);
          const isToday = isSameDay(new Date(), date);
          return (
            <button
              key={date.toISOString()}
              onClick={() => onDateSelect(date)}
              className="flex flex-col items-center py-3 px-2 rounded-xl min-h-[76px] transition-all"
              style={{
                backgroundColor: isSelected ? 'var(--clay)' : 'var(--bg-surface)',
                color: isSelected ? 'var(--text-on-clay)' : 'var(--text-primary)',
                border: `1.5px solid ${isSelected ? 'var(--clay)' : 'var(--border-default)'}`,
                boxShadow: isSelected ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
              }}
            >
              <span className="font-body text-[11px] uppercase" style={{ fontWeight: 400, opacity: 0.7 }}>
                {format(date, 'EEE')}
              </span>
              <span className="font-display text-xl mt-0.5" style={{ fontWeight: 500 }}>
                {format(date, 'd')}
              </span>
              <span className="font-body text-[10px] uppercase" style={{ fontWeight: 400, opacity: 0.6 }}>
                {isToday ? 'Today' : format(date, 'MMM')}
              </span>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
