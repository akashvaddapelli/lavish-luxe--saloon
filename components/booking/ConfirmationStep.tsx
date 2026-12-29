'use client';
import { motion, useReducedMotion } from 'framer-motion';
import { format } from 'date-fns';
import Link from 'next/link';
import { Calendar } from 'lucide-react';
import SuccessConfetti from './SuccessConfetti';
import AnimatedCheckmark from './AnimatedCheckmark';

interface Props {
  bookingRef: string;
  selectedServices: any[];
  selectedDate: Date;
  selectedTime: string | null;
  customerName: string;
  finalAmount: number;
  onBookAnother: () => void;
}

export default function ConfirmationStep(props: Props) {
  const shouldReduceMotion = useReducedMotion();
  const serviceNames = props.selectedServices.map(s => s.name).join(', ');
  const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`LUXE - ${serviceNames}`)}&dates=${format(props.selectedDate, 'yyyyMMdd')}T${props.selectedTime?.replace(':', '')}00/${format(props.selectedDate, 'yyyyMMdd')}T${props.selectedTime?.replace(':', '')}00&details=${encodeURIComponent(`Booking Ref: ${props.bookingRef}\nServices: ${serviceNames}`)}`;

  return (
    <motion.div
      initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: shouldReduceMotion ? 0.1 : 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="text-center relative"
    >
      <div className="relative w-20 h-20 mx-auto mb-6">
        <SuccessConfetti />
        <span className="success-glow-ring" aria-hidden="true" />
        <motion.div
          initial={{ scale: shouldReduceMotion ? 1 : 0.8, opacity: shouldReduceMotion ? 1 : 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: shouldReduceMotion ? 0 : 0.15, duration: shouldReduceMotion ? 0.1 : 0.4 }}
          className="relative z-10 w-full h-full rounded-full flex items-center justify-center"
          style={{ backgroundColor: 'rgba(76,175,128,0.15)', border: '2px solid var(--clay)' }}
        >
          <AnimatedCheckmark size={36} reduceMotion={!!shouldReduceMotion} />
        </motion.div>
        <span className="success-sparkle success-sparkle-0" aria-hidden="true" />
        <span className="success-sparkle success-sparkle-1" aria-hidden="true" />
        <span className="success-sparkle success-sparkle-2" aria-hidden="true" />
        <span className="success-sparkle success-sparkle-3" aria-hidden="true" />
        <span className="success-sparkle success-sparkle-4" aria-hidden="true" />
      </div>

      <h2 className="font-display text-3xl mb-2" style={{ color: 'var(--text-primary)' }}>
        Booking Confirmed
      </h2>
      <p className="font-body text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>
        Thank you, {props.customerName}
      </p>
      <BookingRefReveal value={props.bookingRef} reduceMotion={!!shouldReduceMotion} />

      <div className="rounded-xl p-5 mb-8 text-left space-y-3 border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)' }}>
        <div className="flex items-center gap-3">
          <Calendar size={16} style={{ color: 'var(--text-muted)' }} />
          <div>
            <span className="font-body text-sm block" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
              {format(props.selectedDate, 'EEEE, MMMM d')} at {props.selectedTime}
            </span>
            <span className="font-body text-xs" style={{ color: 'var(--text-secondary)' }}>
              {serviceNames}
            </span>
          </div>
        </div>
        <div className="flex justify-between pt-3 border-t" style={{ borderColor: 'var(--border-default)' }}>
          <span className="font-body text-sm" style={{ color: 'var(--text-secondary)' }}>Total Paid</span>
          <span className="font-display text-xl" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
            ₹{props.finalAmount.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <a
          href={calendarUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full font-body text-sm py-3.5 rounded-full border flex items-center justify-center gap-2 min-h-[48px] transition-all"
          style={{ borderColor: 'var(--border-default)', color: 'var(--text-primary)', fontWeight: 500 }}
        >
          <Calendar size={16} /> Add to Calendar
        </a>
        <Link
          href="/profile"
          className="w-full font-body text-sm py-3.5 rounded-full border flex items-center justify-center min-h-[48px] transition-all"
          style={{ borderColor: 'var(--border-default)', color: 'var(--text-primary)', fontWeight: 500 }}
        >
          View Appointment
        </Link>
        <button
          type="button"
          onClick={props.onBookAnother}
          className="w-full font-body text-sm py-3.5 rounded-full flex items-center justify-center min-h-[48px] transition-all"
          style={{ backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)', fontWeight: 500 }}
        >
          Book Another Service
        </button>
      </div>
    </motion.div>
  );
}

function BookingRefReveal({ value, reduceMotion }: { value: string; reduceMotion: boolean }) {
  return (
    <motion.p
      className="font-body text-xs uppercase tracking-widest mb-8"
      style={{ color: 'var(--text-muted)' }}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: reduceMotion ? 0 : 0.04, delayChildren: reduceMotion ? 0 : 0.8 },
        },
      }}
    >
      <motion.span variants={{ hidden: { opacity: reduceMotion ? 1 : 0 }, visible: { opacity: 1 } }}>
        Ref:{' '}
      </motion.span>
      {value.split('').map((char, i) => (
        <motion.span
          key={i}
          className="inline-block"
          variants={{
            hidden: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 6 },
            visible: { opacity: 1, y: 0 },
          }}
        >
          {char}
        </motion.span>
      ))}
    </motion.p>
  );
}
