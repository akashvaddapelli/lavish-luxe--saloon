import { useMemo } from 'react';
import { addDays, isSameDay, format } from 'date-fns';
import FadeUp from '@/components/ui/FadeUp';

interface Props { selectedDate: Date; selectedTime: string | null; onDateSelect: (d: Date) => void; onTimeSelect: (t: string) => void; onContinue: () => void; }

export default function DateTimeStep({ selectedDate, selectedTime, onDateSelect, onTimeSelect, onContinue }: Props) {
  const dateOptions = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(new Date(), i)), []);
  const timeSlots = useMemo(() => { const s: string[] = []; for (let h = 9; h < 20; h++) { s.push(`${h.toString().padStart(2,'0')}:00`); s.push(`${h.toString().padStart(2,'0')}:30`); } return s; }, []);

  return (
    <FadeUp>
      <h3 className="font-display italic text-[24px] mb-5" style={{ color: 'var(--cream)' }}>Pick Date & Time</h3>
      <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-6 pb-2">
        {dateOptions.map(date => (
          <button key={date.toISOString()} onClick={() => onDateSelect(date)}
            className="flex flex-col items-center px-3 py-2 rounded-[14px] min-w-[60px] min-h-[68px] transition-all"
            style={{
              backgroundColor: isSameDay(selectedDate, date) ? 'var(--sage)' : 'var(--bg-card)',
              color: isSameDay(selectedDate, date) ? 'var(--text-on-sage)' : 'var(--text-secondary)',
              border: `1px solid ${isSameDay(selectedDate, date) ? 'var(--sage)' : 'var(--sage-border)'}`,
            }}>
            <span className="font-body text-[10px] uppercase" style={{ fontWeight: 300 }}>{format(date, 'EEE')}</span>
            <span className="font-display text-[20px]">{format(date, 'd')}</span>
            <span className="font-body text-[9px] uppercase" style={{ fontWeight: 300 }}>{format(date, 'MMM')}</span>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-6">
        {timeSlots.map(time => (
          <button key={time} onClick={() => onTimeSelect(time)}
            className="font-body text-[14px] py-2.5 rounded-full transition-all min-h-[44px]"
            style={{
              backgroundColor: selectedTime === time ? 'var(--sage)' : 'var(--bg-card)',
              color: selectedTime === time ? 'var(--text-on-sage)' : 'var(--cream)',
              border: `1px solid ${selectedTime === time ? 'var(--sage)' : 'var(--sage-border)'}`,
              fontWeight: 300,
            }}>
            {time}
          </button>
        ))}
      </div>
      {selectedTime && (
        <button onClick={onContinue} className="w-full font-body text-[11px] tracking-[3px] uppercase py-3.5 rounded-full min-h-[48px] transition-all hover:scale-[1.015]"
          style={{ background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))', color: 'var(--text-on-sage)', fontWeight: 400 }}>Continue</button>
      )}
    </FadeUp>
  );
}
