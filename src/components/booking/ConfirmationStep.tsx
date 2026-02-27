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
        <CheckCircle size={36} style={{ color: 'var(--sage)' }} />
      </motion.div>

      <h3 className="font-display italic text-[28px] mb-2" style={{ color: 'var(--cream)' }}>Booking Confirmed</h3>
      <p className="font-body text-[14px] mb-1" style={{ color: 'var(--text-secondary)', fontWeight: 300 }}>Thank you, {props.customerName}</p>
      <p className="font-body text-[11px] uppercase tracking-[3px] mb-6" style={{ color: 'var(--text-muted)', fontWeight: 300 }}>Ref: {props.bookingRef}</p>

      <div className="glass-card p-5 mb-6 text-left space-y-3">
        <div className="flex items-center gap-3">
          <Calendar size={16} style={{ color: 'var(--text-muted)' }} />
          <div>
            <span className="font-body text-[14px] block" style={{ color: 'var(--cream)', fontWeight: 300 }}>{format(props.selectedDate, 'EEEE, MMMM d')} at {props.selectedTime}</span>
            <span className="font-body text-[12px]" style={{ color: 'var(--text-muted)', fontWeight: 300 }}>{props.selectedService?.name}</span>
          </div>
        </div>
        {props.selectedStylist && (
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: 'var(--sage)' }} />
            <span className="font-body text-[14px]" style={{ color: 'var(--cream)', fontWeight: 300 }}>with {props.selectedStylist.name}</span>
          </div>
        )}
        <div className="flex items-center gap-3">
          <MapPin size={16} style={{ color: 'var(--text-muted)' }} />
          <span className="font-body text-[14px]" style={{ color: 'var(--cream)', fontWeight: 300 }}>LUXE Salon, Mumbai</span>
        </div>
        <div className="flex justify-between pt-3 border-t" style={{ borderColor: 'var(--sage-border)' }}>
          <span className="font-body text-[14px]" style={{ color: 'var(--text-muted)', fontWeight: 300 }}>Amount</span>
          <span className="font-display text-[20px]" style={{ color: 'var(--sage)', fontWeight: 600 }}>₹{props.finalAmount.toLocaleString('en-IN')}</span>
        </div>
      </div>

      <div className="space-y-3">
        <a href={calendarUrl} target="_blank" rel="noopener noreferrer"
          className="w-full font-body text-[11px] tracking-[2px] uppercase py-3 rounded-full border flex items-center justify-center gap-2 min-h-[48px]"
          style={{ borderColor: 'var(--sage-border)', color: 'var(--cream)', fontWeight: 300 }}>
          <Calendar size={16} /> Add to Calendar
        </a>
        <Link to="/book"
          className="w-full font-body text-[11px] tracking-[2px] uppercase py-3 rounded-full border flex items-center justify-center min-h-[48px]"
          style={{ borderColor: 'var(--sage-border)', color: 'var(--cream)', fontWeight: 300 }}>
          Book Another Service
        </Link>
        <Link to="/"
          className="w-full font-body text-[11px] tracking-[3px] uppercase py-3.5 rounded-full flex items-center justify-center min-h-[48px]"
          style={{ background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))', color: 'var(--text-on-sage)', fontWeight: 400 }}>
          Back to Home
        </Link>
      </div>
    </motion.div>
  );
}
