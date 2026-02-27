import { useState } from 'react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { Clock, CreditCard, AlertCircle } from 'lucide-react';

interface Props {
  selectedServices: any[];
  selectedDate: Date;
  selectedTime: string | null;
  customerName: string;
  totalDuration: number;
  totalPrice: number;
  discount: number;
  couponCode: string;
  onCouponChange: (v: string) => void;
  onApplyCoupon: () => void;
  couponApplied: boolean;
  submitting: boolean;
  onSubmit: () => void;
}

export default function PaymentStep(props: Props) {
  const finalPrice = Math.max(0, props.totalPrice - props.discount);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      <h2 className="font-display text-3xl md:text-4xl mb-2" style={{ color: 'var(--text-primary)' }}>
        Review & Pay
      </h2>
      <p className="font-body text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>
        Confirm your booking details
      </p>

      {/* Summary card */}
      <div className="glass-card p-5 mb-5 space-y-3">
        <div className="space-y-2">
          {props.selectedServices.map(s => (
            <div key={s.id} className="flex justify-between items-center">
              <div>
                <span className="font-body text-sm block" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{s.name}</span>
                <span className="font-body text-xs flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                  <Clock size={11} /> {s.duration_minutes} min
                </span>
              </div>
              <span className="font-display text-lg" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                ₹{Number(s.price).toLocaleString('en-IN')}
              </span>
            </div>
          ))}
        </div>

        <div className="border-t pt-3 space-y-2" style={{ borderColor: 'var(--border-default)' }}>
          <Row label="Date" value={format(props.selectedDate, 'EEEE, MMMM d')} />
          <Row label="Time" value={props.selectedTime || ''} />
          <Row label="Duration" value={`${props.totalDuration} min`} />
          <Row label="Client" value={props.customerName} />
        </div>

        <div className="border-t pt-3 space-y-2" style={{ borderColor: 'var(--border-default)' }}>
          <Row label="Subtotal" value={`₹${props.totalPrice.toLocaleString('en-IN')}`} />
          {props.discount > 0 && (
            <div className="flex justify-between">
              <span className="font-body text-sm" style={{ color: 'var(--success-text)' }}>Discount</span>
              <span className="font-body text-sm" style={{ color: 'var(--success-text)', fontWeight: 500 }}>-₹{props.discount.toLocaleString('en-IN')}</span>
            </div>
          )}
          <div className="flex justify-between pt-2 border-t" style={{ borderColor: 'var(--border-default)' }}>
            <span className="font-body text-base" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Total</span>
            <span className="font-display text-2xl" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
              ₹{finalPrice.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>

      {/* Coupon */}
      <div className="glass-card p-4 mb-5">
        <label className="font-body text-xs block mb-3" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
          Coupon / Gift Voucher
        </label>
        <div className="flex gap-2">
          <input
            value={props.couponCode}
            onChange={e => props.onCouponChange(e.target.value.toUpperCase())}
            className="flex-1 h-11 px-4 rounded-[var(--r-md)] border font-body text-sm uppercase tracking-wider focus:outline-none"
            style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
            placeholder="ENTER CODE"
            disabled={props.couponApplied}
          />
          <button
            onClick={props.onApplyCoupon}
            disabled={!props.couponCode || props.couponApplied}
            className="font-body text-sm px-5 rounded-[var(--r-md)] disabled:opacity-50 transition-all min-h-[44px]"
            style={{
              backgroundColor: props.couponApplied ? 'var(--success)' : 'var(--sage)',
              color: props.couponApplied ? 'var(--success-text)' : 'var(--text-on-sage)',
              fontWeight: 500,
            }}
          >
            {props.couponApplied ? '✓ Applied' : 'Apply'}
          </button>
        </div>
      </div>

      {/* Dev mode notice */}
      <div className="flex items-start gap-3 p-4 rounded-[var(--r-md)] mb-6" style={{ backgroundColor: 'var(--rose-subtle)', border: '1px solid var(--rose)' }}>
        <AlertCircle size={16} className="mt-0.5 shrink-0" style={{ color: 'var(--text-secondary)' }} />
        <p className="font-body text-xs" style={{ color: 'var(--text-secondary)' }}>
          Online payment will be activated once API keys are configured. Currently using Pay at Salon.
        </p>
      </div>
    </motion.div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="font-body text-sm" style={{ color: 'var(--text-secondary)' }}>{label}</span>
      <span className="font-body text-sm" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{value}</span>
    </div>
  );
}
