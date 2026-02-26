import { useState } from 'react';
import { format } from 'date-fns';
import FadeUp from '@/components/ui/FadeUp';
import { Tag, Gift, CreditCard } from 'lucide-react';

interface Props {
  selectedService: any;
  selectedStylist: any;
  selectedDate: Date;
  selectedTime: string | null;
  customerName: string;
  couponCode: string;
  onCouponChange: (v: string) => void;
  discount: number;
  onApplyCoupon: () => void;
  couponApplied: boolean;
  submitting: boolean;
  onSubmit: () => void;
}

export default function PaymentStep(props: Props) {
  const { selectedService, selectedStylist, selectedDate, selectedTime } = props;
  const price = Number(selectedService?.price || 0);
  const finalPrice = Math.max(0, price - props.discount);

  return (
    <FadeUp>
      <h3 className="font-display text-[24px] mb-4" style={{ color: 'var(--text-primary)' }}>Review & Confirm</h3>

      {/* Full summary */}
      <div className="rounded-xl p-5 mb-5 space-y-3" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--gold-border)' }}>
        <Row label="Service" value={selectedService?.name} />
        {selectedStylist && <Row label="Stylist" value={selectedStylist.name} />}
        <Row label="Date" value={format(selectedDate, 'EEEE, MMMM d')} />
        <Row label="Time" value={selectedTime || ''} />
        <Row label="Duration" value={`${selectedService?.duration_minutes || 30} min`} />
        <Row label="Client" value={props.customerName} />

        <div className="border-t pt-3 space-y-2" style={{ borderColor: 'var(--gold-border)' }}>
          <Row label="Subtotal" value={`₹${price.toLocaleString('en-IN')}`} />
          {props.discount > 0 && (
            <div className="flex justify-between">
              <span className="font-body text-[13px]" style={{ color: 'var(--success)' }}>Discount</span>
              <span className="font-body text-[14px]" style={{ color: 'var(--success)' }}>-₹{props.discount.toLocaleString('en-IN')}</span>
            </div>
          )}
          <div className="flex justify-between pt-2 border-t" style={{ borderColor: 'var(--gold-border)' }}>
            <span className="font-body text-[15px] font-semibold" style={{ color: 'var(--text-primary)' }}>Total</span>
            <span className="font-display font-bold text-[26px]" style={{ color: 'var(--gold)' }}>₹{finalPrice.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* Coupon */}
      <div className="rounded-xl p-4 mb-5" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--gold-border)' }}>
        <label className="font-caption text-[11px] uppercase tracking-[1.5px] flex items-center gap-2 mb-3" style={{ color: 'var(--gold)' }}>
          <Tag size={14} /> Coupon / Gift Voucher
        </label>
        <div className="flex gap-2">
          <input value={props.couponCode} onChange={e => props.onCouponChange(e.target.value.toUpperCase())}
            className="flex-1 h-11 px-4 rounded-lg border font-body text-[14px] uppercase tracking-wider focus:outline-none"
            style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--gold-border)', color: 'var(--text-primary)' }}
            placeholder="ENTER CODE" disabled={props.couponApplied} />
          <button onClick={props.onApplyCoupon} disabled={!props.couponCode || props.couponApplied}
            className="font-logo text-[10px] uppercase tracking-[1.5px] px-4 rounded-lg disabled:opacity-50"
            style={{ backgroundColor: props.couponApplied ? 'var(--success)' : 'var(--gold)', color: 'var(--bg-primary)' }}>
            {props.couponApplied ? '✓ Applied' : 'Apply'}
          </button>
        </div>
      </div>

      {/* Payment method */}
      <div className="rounded-xl p-4 mb-6" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--gold-border)' }}>
        <label className="font-caption text-[11px] uppercase tracking-[1.5px] flex items-center gap-2 mb-3" style={{ color: 'var(--gold)' }}>
          <CreditCard size={14} /> Payment Method
        </label>
        <div className="flex gap-2">
          <div className="flex-1 p-3 rounded-lg border-2 text-center"
            style={{ borderColor: 'var(--gold)', backgroundColor: 'var(--gold-subtle)' }}>
            <span className="font-body text-[13px] font-medium" style={{ color: 'var(--gold)' }}>Pay at Salon</span>
          </div>
          <div className="flex-1 p-3 rounded-lg border text-center opacity-50"
            style={{ borderColor: 'var(--gold-border)', backgroundColor: 'var(--bg-elevated)' }}>
            <span className="font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>Online (Soon)</span>
          </div>
        </div>
      </div>

      <button onClick={props.onSubmit} disabled={props.submitting}
        className="w-full font-logo text-[12px] uppercase tracking-[2px] py-4 rounded-full relative overflow-hidden min-h-[52px] disabled:opacity-50"
        style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}>
        <span className="relative z-10">{props.submitting ? 'Booking...' : `Confirm Booking — ₹${finalPrice.toLocaleString('en-IN')}`}</span>
        <span className="absolute inset-0" style={{
          background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.18) 50%, transparent 80%)',
          backgroundSize: '250% 100%',
          animation: 'btnShimmer 3.5s ease infinite',
        }} />
      </button>
    </FadeUp>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>{label}</span>
      <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>{value}</span>
    </div>
  );
}
