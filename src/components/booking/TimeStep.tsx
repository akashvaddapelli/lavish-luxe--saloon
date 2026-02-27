import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';

interface Props {
  selectedDate: Date;
  selectedTime: string | null;
  onTimeSelect: (t: string) => void;
}

export default function TimeStep({ selectedDate, selectedTime, onTimeSelect }: Props) {
  const timeSlots = useMemo(() => {
    const s: string[] = [];
    for (let h = 9; h < 20; h++) {
      s.push(`${h.toString().padStart(2, '0')}:00`);
      s.push(`${h.toString().padStart(2, '0')}:30`);
    }
    return s;
  }, []);

  const morningSlots = timeSlots.filter(t => parseInt(t) < 12);
  const afternoonSlots = timeSlots.filter(t => parseInt(t) >= 12 && parseInt(t) < 17);
  const eveningSlots = timeSlots.filter(t => parseInt(t) >= 17);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      <h2 className="font-display text-3xl md:text-4xl mb-2" style={{ color: 'var(--text-primary)' }}>
        Select Time
      </h2>
      <p className="font-body text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>
        {format(selectedDate, 'EEEE, MMMM d')}
      </p>

      <TimeGroup label="Morning" slots={morningSlots} selectedTime={selectedTime} onTimeSelect={onTimeSelect} />
      <TimeGroup label="Afternoon" slots={afternoonSlots} selectedTime={selectedTime} onTimeSelect={onTimeSelect} />
      <TimeGroup label="Evening" slots={eveningSlots} selectedTime={selectedTime} onTimeSelect={onTimeSelect} />
    </motion.div>
  );
}

function TimeGroup({ label, slots, selectedTime, onTimeSelect }: { label: string; slots: string[]; selectedTime: string | null; onTimeSelect: (t: string) => void }) {
  if (slots.length === 0) return null;
  return (
    <div className="mb-6">
      <span className="font-body text-xs uppercase tracking-wider block mb-3" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
        {label}
      </span>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {slots.map(time => {
          const isSelected = selectedTime === time;
          return (
            <button
              key={time}
              onClick={() => onTimeSelect(time)}
              className="font-body text-sm py-3 rounded-full transition-all min-h-[48px]"
              style={{
                backgroundColor: isSelected ? 'var(--sage)' : 'var(--bg-surface)',
                color: isSelected ? 'var(--text-on-sage)' : 'var(--text-primary)',
                border: `1.5px solid ${isSelected ? 'var(--sage)' : 'var(--border-default)'}`,
                fontWeight: isSelected ? 500 : 400,
              }}
            >
              {time}
            </button>
          );
        })}
      </div>
    </div>
  );
}
