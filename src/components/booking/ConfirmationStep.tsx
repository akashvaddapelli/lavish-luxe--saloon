import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle } from 'lucide-react';

interface Props {
  bookingRef: string;
  selectedServices: any[];
  selectedDate: Date;
  selectedTime: string | null;
  customerName: string;
  finalAmount: number;
}

export default function ConfirmationStep(props: Props) {
  const serviceNames = props.selectedServices.map(s => s.name).join(', ');
  const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`LUXE - ${serviceNames}`)}&dates=${format(props.selectedDate, 'yyyyMMdd')}T${props.selectedTime?.replace(':', '')}00/${format(props.selectedDate, 'yyyyMMdd')}T${props.selectedTime?.replace(':', '')}00&details=${encodeURIComponent(`Booking Ref: ${props.bookingRef}\nServices: ${serviceNames}`)}`;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="text-center"
    >
      {/* Success icon */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.4 }}
        className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
        style={{ backgroundColor: 'var(--success)', border: '2px solid var(--sage)' }}
      >
        <CheckCircle size={36} style={{ color: 'var(--success-text)' }} />
      </motion.div>

      <h2 className="font-display text-3xl mb-2" style={{ color: 'var(--text-primary)' }}>
        Booking Confirmed
      </h2>
      <p className="font-body text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>
        Thank you, {props.customerName}
      </p>
      <p className="font-body text-xs uppercase tracking-widest mb-8" style={{ color: 'var(--text-muted)' }}>
        Ref: {props.bookingRef}
      </p>

      {/* Summary */}
      <div className="glass-card p-5 mb-8 text-left space-y-3">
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

      {/* Actions */}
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
          to="/profile"
          className="w-full font-body text-sm py-3.5 rounded-full border flex items-center justify-center min-h-[48px] transition-all"
          style={{ borderColor: 'var(--border-default)', color: 'var(--text-primary)', fontWeight: 500 }}
        >
          View Appointment
        </Link>
        <Link
          to="/book"
          onClick={() => window.location.reload()}
          className="w-full font-body text-sm py-3.5 rounded-full flex items-center justify-center min-h-[48px] transition-all"
          style={{ backgroundColor: 'var(--sage)', color: 'var(--text-on-sage)', fontWeight: 500 }}
        >
          Book Another Service
        </Link>
      </div>
    </motion.div>
  );
}
