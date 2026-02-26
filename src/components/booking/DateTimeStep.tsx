import { useMemo } from 'react';
import { addDays, isSameDay, format } from 'date-fns';
import FadeUp from '@/components/ui/FadeUp';

interface Props {
  selectedDate: Date;
  selectedTime: string | null;
  onDateSelect: (d: Date) => void;
  onTimeSelect: (t: string) => void;
  onContinue: () => void;
}

export default function DateTimeStep({ selectedDate, selectedTime, onDateSelect, onTimeSelect, onContinue }: Props) {
  const dateOptions = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(new Date(), i)), []);

  const timeSlots = useMemo(() => {
    const slots: string[] = [];
    for (let h = 9; h < 20; h++) {
      slots.push(`${h.toString().padStart(2, '0')}:00`);
      slots.push(`${h.toString().padStart(2, '0')}:30`);
    }
    return slots;
  }, []);

  return (
    <FadeUp>
      <h3 className="font-display text-[24px] mb-4" style={{ color: 'var(--text-primary)' }}>Pick Date & Time</h3>

      <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-6 pb-2">
        {dateOptions.map(date => (
          <button key={date.toISOString()}
            onClick={() => onDateSelect(date)}
            className="flex flex-col items-center px-3 py-2 rounded-xl min-w-[60px] min-h-[68px] transition-all"
            style={{
              backgroundColor: isSameDay(selectedDate, date) ? 'var(--gold)' : 'var(--bg-card)',
              color: isSameDay(selectedDate, date) ? 'var(--bg-primary)' : 'var(--text-secondary)',
              border: '1px solid var(--gold-border)',
            }}>
            <span className="font-caption text-[10px] uppercase">{format(date, 'EEE')}</span>
            <span className="font-display text-[20px] font-semibold">{format(date, 'd')}</span>
            <span className="font-caption text-[9px] uppercase">{format(date, 'MMM')}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-6">
        {timeSlots.map(time => (
          <button key={time}
            onClick={() => onTimeSelect(time)}
            className="font-body text-[14px] py-2.5 rounded-lg transition-all min-h-[44px]"
            style={{
              backgroundColor: selectedTime === time ? 'var(--gold)' : 'var(--bg-card)',
              color: selectedTime === time ? 'var(--bg-primary)' : 'var(--text-secondary)',
              border: '1px solid var(--gold-border)',
            }}>
            {time}
          </button>
        ))}
      </div>

      {selectedTime && (
        <button onClick={onContinue}
          className="w-full font-logo text-[12px] uppercase tracking-[2px] py-3.5 rounded-full min-h-[48px]"
          style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}>
          Continue
        </button>
      )}
    </FadeUp>
  );
}
