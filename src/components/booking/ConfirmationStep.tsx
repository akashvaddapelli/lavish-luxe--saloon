import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, CheckCircle } from 'lucide-react';

interface Props { bookingRef: string; selectedService: any; selectedStylist: any; selectedDate: Date; selectedTime: string | null; customerName: string; finalAmount: number; }

export default function ConfirmationStep(props: Props) {
  const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`LUXE - ${props.selectedService?.name || 'Appointment'}`)}&dates=${format(props.selectedDate, 'yyyyMMdd')}T${props.selectedTime?.replace(':', '')}00/${format(props.selectedDate, 'yyyyMMdd')}T${props.selectedTime?.replace(':', '')}00&details=${encodeURIComponent(`Booking Ref: ${props.bookingRef}\nService: ${props.selectedService?.name}\nStylist: ${props.selectedStylist?.name || 'Any'}`)}`;

  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45 }} className="text-center">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.1, duration: 0.4 }}
        className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
        style={{ backgroundColor: 'var(--success)', border: '2px solid var(--sage)' }}>
        <CheckCircle size={36} style={{ color: 'var(--success-text)' }} />
      </motion.div>

      <h3 className="font-display text-[28px] mb-2" style={{ color: 'var(--text-primary)' }}>Booking Confirmed</h3>
      <p className="font-body text-[14px] mb-1" style={{ color: 'var(--text-secondary)' }}>Thank you, {props.customerName}</p>
      <p className="font-body text-[12px] uppercase tracking-[2px] mb-6" style={{ color: 'var(--text-muted)' }}>Ref: {props.bookingRef}</p>

      <div className="rounded-[16px] p-5 mb-6 text-left space-y-3" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}>
        <div className="flex items-center gap-3">
          <Calendar size={16} style={{ color: 'var(--text-muted)' }} />
          <div>
            <span className="font-body text-[14px] block" style={{ color: 'var(--text-primary)' }}>{format(props.selectedDate, 'EEEE, MMMM d')} at {props.selectedTime}</span>
            <span className="font-body text-[12px]" style={{ color: 'var(--text-muted)' }}>{props.selectedService?.name}</span>
          </div>
        </div>
        {props.selectedStylist && (
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: 'var(--sage)' }} />
            <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>with {props.selectedStylist.name}</span>
          </div>
        )}
        <div className="flex items-center gap-3">
          <MapPin size={16} style={{ color: 'var(--text-muted)' }} />
          <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>LUXE Salon, Mumbai</span>
        </div>
        <div className="flex justify-between pt-3 border-t" style={{ borderColor: 'var(--border-default)' }}>
          <span className="font-body text-[14px]" style={{ color: 'var(--text-muted)' }}>Amount</span>
          <span className="font-display text-[20px]" style={{ color: 'var(--text-primary)' }}>₹{props.finalAmount.toLocaleString('en-IN')}</span>
        </div>
      </div>

      <div className="space-y-3">
        <a href={calendarUrl} target="_blank" rel="noopener noreferrer"
          className="w-full font-body text-[13px] py-3 rounded-full border flex items-center justify-center gap-2 min-h-[48px]"
          style={{ borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}>
          <Calendar size={16} /> Add to Calendar
        </a>
        <Link to="/book"
          className="w-full font-body text-[13px] py-3 rounded-full border flex items-center justify-center min-h-[48px]"
          style={{ borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}>
          Book Another Service
        </Link>
        <Link to="/"
          className="w-full font-body text-[14px] py-3.5 rounded-full flex items-center justify-center min-h-[48px]"
          style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-primary)' }}>
          Back to Home
        </Link>
      </div>
    </motion.div>
  );
}
