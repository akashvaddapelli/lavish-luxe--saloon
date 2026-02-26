import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Phone, CheckCircle } from 'lucide-react';

interface Props {
  bookingRef: string;
  selectedService: any;
  selectedStylist: any;
  selectedDate: Date;
  selectedTime: string | null;
  customerName: string;
  finalAmount: number;
}

// Simple confetti
function Confetti() {
  const [particles] = useState(() =>
    Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 0.5,
      duration: 1.5 + Math.random() * 1.5,
      color: ['var(--gold)', 'var(--gold-light)', 'var(--cream)', 'var(--gold-dark)'][Math.floor(Math.random() * 4)],
      size: 4 + Math.random() * 6,
    }))
  );

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 100 }}>
      {particles.map(p => (
        <motion.div
          key={p.id}
          initial={{ y: -20, x: `${p.x}vw`, opacity: 1, rotate: 0 }}
          animate={{ y: '110vh', opacity: 0, rotate: 360 + Math.random() * 360 }}
          transition={{ delay: p.delay, duration: p.duration, ease: 'easeIn' }}
          className="absolute rounded-sm"
          style={{ width: p.size, height: p.size, backgroundColor: p.color }}
        />
      ))}
    </div>
  );
}

export default function ConfirmationStep(props: Props) {
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setShowConfetti(false), 4000);
    return () => clearTimeout(t);
  }, []);

  const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    `LUXE - ${props.selectedService?.name || 'Appointment'}`
  )}&dates=${format(props.selectedDate, 'yyyyMMdd')}T${props.selectedTime?.replace(':', '')}00/${format(props.selectedDate, 'yyyyMMdd')}T${props.selectedTime?.replace(':', '')}00&details=${encodeURIComponent(
    `Booking Ref: ${props.bookingRef}\nService: ${props.selectedService?.name}\nStylist: ${props.selectedStylist?.name || 'Any'}`
  )}`;

  return (
    <>
      {showConfetti && <Confetti />}
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}
        className="text-center">

        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring' }}
          className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
          style={{ backgroundColor: 'var(--gold-subtle)', border: '2px solid var(--gold)' }}>
          <CheckCircle size={40} style={{ color: 'var(--gold)' }} />
        </motion.div>

        <h3 className="font-display text-[28px] mb-2" style={{ color: 'var(--text-primary)' }}>Booking Confirmed!</h3>
        <p className="font-body text-[14px] mb-1" style={{ color: 'var(--text-secondary)' }}>Thank you, {props.customerName}</p>
        <p className="font-caption text-[12px] uppercase tracking-[2px] mb-6" style={{ color: 'var(--gold)' }}>
          Ref: {props.bookingRef}
        </p>

        {/* Details card */}
        <div className="rounded-xl p-5 mb-6 text-left space-y-3" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--gold-border)' }}>
          <div className="flex items-center gap-3">
            <Calendar size={16} style={{ color: 'var(--gold)' }} />
            <div>
              <span className="font-body text-[14px] block" style={{ color: 'var(--text-primary)' }}>
                {format(props.selectedDate, 'EEEE, MMMM d')} at {props.selectedTime}
              </span>
              <span className="font-body text-[12px]" style={{ color: 'var(--text-muted)' }}>{props.selectedService?.name}</span>
            </div>
          </div>
          {props.selectedStylist && (
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: 'var(--gold)' }} />
              <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>with {props.selectedStylist.name}</span>
            </div>
          )}
          <div className="flex items-center gap-3">
            <MapPin size={16} style={{ color: 'var(--gold)' }} />
            <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>LUXE Salon, Mumbai</span>
          </div>
          <div className="flex justify-between pt-3 border-t" style={{ borderColor: 'var(--gold-border)' }}>
            <span className="font-body text-[14px]" style={{ color: 'var(--text-muted)' }}>Amount (Pay at Salon)</span>
            <span className="font-display font-semibold text-[20px]" style={{ color: 'var(--gold)' }}>
              ₹{props.finalAmount.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <a href={calendarUrl} target="_blank" rel="noopener noreferrer"
            className="w-full font-logo text-[11px] uppercase tracking-[2px] py-3 rounded-full border flex items-center justify-center gap-2 min-h-[48px]"
            style={{ borderColor: 'var(--gold-border-strong)', color: 'var(--gold)' }}>
            <Calendar size={16} /> Add to Google Calendar
          </a>
          <Link to="/"
            className="w-full font-logo text-[12px] uppercase tracking-[2px] py-3.5 rounded-full flex items-center justify-center min-h-[48px] relative overflow-hidden"
            style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}>
            <span className="relative z-10">Back to Home</span>
          </Link>
        </div>
      </motion.div>
    </>
  );
}
