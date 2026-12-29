'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { format } from 'date-fns';
import { getSalonNow, timeToMinutes } from '@/lib/business-hours';

// Poll for freshly-booked slots while the picker is on screen so a slot
// grabbed by another customer can't sit there looking selectable.
const AVAILABILITY_REFETCH_MS = 12_000;

interface Props {
  selectedDate: Date;
  selectedTime: string | null;
  onTimeSelect: (t: string | null) => void;
  totalDuration?: number;
  selectedStylistId?: string | null;
  selectedServiceIds?: string[];
}

export default function TimeStep({ selectedDate, selectedTime, onTimeSelect, totalDuration = 30, selectedStylistId, selectedServiceIds = [] }: Props) {
  const dateStr = selectedDate.toISOString().split('T')[0];
  const [unavailableMessage, setUnavailableMessage] = useState<string | null>(null);

  const { data, isFetching } = useQuery<{ status: 'ok' | 'no_eligible_stylist'; blocked: string[] }>({
    queryKey: ['availability', selectedStylistId ?? 'any', selectedServiceIds, dateStr, totalDuration],
    queryFn: () => {
      const params = new URLSearchParams({ date: dateStr, duration: String(totalDuration) });
      if (selectedStylistId) {
        params.set('stylistId', selectedStylistId);
      } else {
        params.set('stylistId', 'any');
        params.set('serviceIds', selectedServiceIds.join(','));
      }
      return fetch(`/api/bookings/availability?${params.toString()}`).then(r => r.json());
    },
    enabled: !!selectedStylistId || selectedServiceIds.length > 0,
    staleTime: 10_000,
    refetchInterval: AVAILABILITY_REFETCH_MS,
    refetchOnWindowFocus: true,
  });
  const bookedSlots = data?.blocked ?? [];
  const noEligibleStylist = data?.status === 'no_eligible_stylist';

  // If the slot the customer already picked gets booked out from under them
  // by someone else, drop the selection immediately instead of waiting for
  // the booking submit to fail.
  const previousBookedRef = useRef<string[]>([]);
  useEffect(() => {
    const previouslyBooked = previousBookedRef.current;
    const wasFreshlyBlocked = !!selectedTime && bookedSlots.includes(selectedTime) && !previouslyBooked.includes(selectedTime);
    if (wasFreshlyBlocked) {
      onTimeSelect(null);
      setUnavailableMessage(`${selectedTime} was just booked by another customer. Please choose a different time.`);
    }
    previousBookedRef.current = bookedSlots;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookedSlots]);

  useEffect(() => {
    if (!unavailableMessage) return;
    const t = setTimeout(() => setUnavailableMessage(null), 6000);
    return () => clearTimeout(t);
  }, [unavailableMessage]);

  const timeSlots = useMemo(() => {
    const s: string[] = [];
    const closingHour = 20;
    for (let h = 9; h < closingHour; h++) {
      for (const m of [0, 30]) {
        const startMinutes = h * 60 + m;
        const endMinutes = startMinutes + totalDuration;
        if (endMinutes <= closingHour * 60) {
          s.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
        }
      }
    }
    return s;
  }, [totalDuration]);

  // A slot that has already elapsed today is just as unselectable as a
  // booked one — recomputed periodically so a lingering customer doesn't
  // keep seeing a now-past time as pickable.
  const [nowTick, setNowTick] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);
  const pastSlots = useMemo(() => {
    const salonNow = getSalonNow();
    if (dateStr !== salonNow.date) return [];
    return timeSlots.filter(t => timeToMinutes(t) < salonNow.minutes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeSlots, dateStr, nowTick]);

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
        {format(selectedDate, 'EEEE, MMMM d')} · {totalDuration} min needed
        {isFetching && (
          <span className="ml-2 inline-block align-middle" style={{ color: 'var(--text-muted)' }}>
            · checking availability…
          </span>
        )}
      </p>

      <AnimatePresence>
        {unavailableMessage && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: 20 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-lg px-4 py-3 text-sm font-body overflow-hidden"
            style={{ backgroundColor: 'var(--clay-subtle)', color: 'var(--text-primary)', border: '1px solid var(--clay-border)' }}
            role="status"
          >
            {unavailableMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {noEligibleStylist ? (
        <div className="text-center py-12">
          <p className="font-body text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
            No single stylist is available to perform the selected combination of services.
          </p>
          <p className="font-body text-xs" style={{ color: 'var(--text-muted)' }}>
            Please go back and choose compatible services or create separate bookings.
          </p>
        </div>
      ) : timeSlots.length === 0 ? (
        <div className="text-center py-12">
          <p className="font-body text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
            No available time slots for this duration.
          </p>
          <p className="font-body text-xs" style={{ color: 'var(--text-muted)' }}>
            Try selecting fewer services or a different date.
          </p>
        </div>
      ) : (
        <>
          <TimeGroup label="Morning" slots={morningSlots} selectedTime={selectedTime} bookedSlots={bookedSlots} pastSlots={pastSlots} onTimeSelect={onTimeSelect} />
          <TimeGroup label="Afternoon" slots={afternoonSlots} selectedTime={selectedTime} bookedSlots={bookedSlots} pastSlots={pastSlots} onTimeSelect={onTimeSelect} />
          <TimeGroup label="Evening" slots={eveningSlots} selectedTime={selectedTime} bookedSlots={bookedSlots} pastSlots={pastSlots} onTimeSelect={onTimeSelect} />
        </>
      )}
    </motion.div>
  );
}

function TimeGroup({
  label,
  slots,
  selectedTime,
  bookedSlots,
  pastSlots,
  onTimeSelect,
}: {
  label: string;
  slots: string[];
  selectedTime: string | null;
  bookedSlots: string[];
  pastSlots: string[];
  onTimeSelect: (t: string | null) => void;
}) {
  if (slots.length === 0) return null;
  return (
    <div className="mb-6">
      <span className="font-body text-xs uppercase tracking-wider block mb-3" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
        {label}
      </span>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {slots.map(time => {
          const isSelected = selectedTime === time;
          const isPast = pastSlots.includes(time);
          const isBooked = !isPast && bookedSlots.includes(time);
          const isUnavailable = isBooked || isPast;
          return (
            <button
              key={time}
              onClick={() => !isUnavailable && onTimeSelect(time)}
              disabled={isUnavailable}
              className="font-body text-sm rounded-full transition-all min-h-[48px] flex flex-col items-center justify-center gap-0.5"
              style={{
                backgroundColor: isUnavailable
                  ? 'var(--bg-surface)'
                  : isSelected
                    ? 'var(--clay)'
                    : 'var(--bg-surface)',
                color: isUnavailable
                  ? 'var(--text-muted)'
                  : isSelected
                    ? 'var(--text-on-clay)'
                    : 'var(--text-primary)',
                border: `1.5px solid ${isUnavailable ? 'var(--border-default)' : isSelected ? 'var(--clay)' : 'var(--border-default)'}`,
                fontWeight: isSelected ? 500 : 400,
                opacity: isUnavailable ? 0.55 : 1,
                cursor: isUnavailable ? 'not-allowed' : 'pointer',
              }}
            >
              <span>{time}</span>
              {isUnavailable && (
                <span
                  className="text-[9px] uppercase tracking-wider"
                  style={{ color: 'var(--text-muted)', fontWeight: 500 }}
                >
                  {isPast ? 'Past' : 'Booked'}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
