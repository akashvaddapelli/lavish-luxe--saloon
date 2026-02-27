import { format } from 'date-fns';
import FadeUp from '@/components/ui/FadeUp';
import { Tag, CreditCard } from 'lucide-react';

interface Props { selectedService: any; selectedStylist: any; selectedDate: Date; selectedTime: string | null; customerName: string; couponCode: string; onCouponChange: (v: string) => void; discount: number; onApplyCoupon: () => void; couponApplied: boolean; submitting: boolean; onSubmit: () => void; }

export default function PaymentStep(props: Props) {
  const price = Number(props.selectedService?.price || 0);
  const finalPrice = Math.max(0, price - props.discount);

  return (
    <FadeUp>
      <h3 className="font-display italic text-[24px] mb-5" style={{ color: 'var(--cream)' }}>Review & Confirm</h3>
      <div className="glass-card p-5 mb-5 space-y-3">
        <Row label="Service" value={props.selectedService?.name} />
        {props.selectedStylist && <Row label="Stylist" value={props.selectedStylist.name} />}
        <Row label="Date" value={format(props.selectedDate, 'EEEE, MMMM d')} />
        <Row label="Time" value={props.selectedTime || ''} />
        <Row label="Duration" value={`${props.selectedService?.duration_minutes || 30} min`} />
        <Row label="Client" value={props.customerName} />
        <div className="border-t pt-3 space-y-2" style={{ borderColor: 'var(--sage-border)' }}>
          <Row label="Subtotal" value={`₹${price.toLocaleString('en-IN')}`} />
          {props.discount > 0 && (
            <div className="flex justify-between"><span className="font-body text-[13px]" style={{ color: 'var(--sage)', fontWeight: 300 }}>Discount</span><span className="font-body text-[14px]" style={{ color: 'var(--sage)', fontWeight: 400 }}>-₹{props.discount.toLocaleString('en-IN')}</span></div>
          )}
          <div className="flex justify-between pt-2 border-t" style={{ borderColor: 'var(--sage-border)' }}>
            <span className="font-body text-[15px]" style={{ color: 'var(--cream)', fontWeight: 400 }}>Total</span>
            <span className="font-display text-[24px]" style={{ color: 'var(--sage)', fontWeight: 600 }}>₹{finalPrice.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* Coupon */}
      <div className="glass-card p-4 mb-5">
        <label className="font-body text-[11px] tracking-[1px] uppercase flex items-center gap-2 mb-3" style={{ color: 'var(--text-secondary)', fontWeight: 300 }}><Tag size={14} /> Coupon / Gift Voucher</label>
        <div className="flex gap-2">
          <input value={props.couponCode} onChange={e => props.onCouponChange(e.target.value.toUpperCase())}
            className="flex-1 h-11 px-4 rounded-[var(--r-md)] border font-body text-[14px] uppercase tracking-wider focus:outline-none"
            style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--sage-border)', color: 'var(--cream)', fontWeight: 300 }} placeholder="ENTER CODE" disabled={props.couponApplied} />
          <button onClick={props.onApplyCoupon} disabled={!props.couponCode || props.couponApplied}
            className="font-body text-[11px] tracking-[1px] uppercase px-4 rounded-[var(--r-md)] disabled:opacity-50 transition-all"
            style={{ backgroundColor: props.couponApplied ? 'var(--success)' : 'var(--sage)', color: props.couponApplied ? 'var(--sage)' : 'var(--text-on-sage)', fontWeight: 400 }}>
            {props.couponApplied ? '✓ Applied' : 'Apply'}
          </button>
        </div>
      </div>

      {/* Payment method */}
      <div className="glass-card p-4 mb-6">
        <label className="font-body text-[11px] tracking-[1px] uppercase flex items-center gap-2 mb-3" style={{ color: 'var(--text-secondary)', fontWeight: 300 }}><CreditCard size={14} /> Payment Method</label>
        <div className="flex gap-2">
          <div className="flex-1 p-3 rounded-[14px] border-2 text-center" style={{ borderColor: 'var(--sage-border-strong)', backgroundColor: 'var(--sage-subtle)' }}>
            <span className="font-body text-[13px]" style={{ color: 'var(--cream)', fontWeight: 400 }}>Pay at Salon</span>
          </div>
          <div className="flex-1 p-3 rounded-[14px] border text-center opacity-50" style={{ borderColor: 'var(--sage-border)' }}>
            <span className="font-body text-[13px]" style={{ color: 'var(--text-muted)', fontWeight: 300 }}>Online (Soon)</span>
          </div>
        </div>
      </div>

      <button onClick={props.onSubmit} disabled={props.submitting}
        className="w-full font-body text-[11px] tracking-[3px] uppercase py-4 rounded-full min-h-[52px] disabled:opacity-50 transition-all hover:scale-[1.015]"
        style={{ background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))', color: 'var(--text-on-sage)', fontWeight: 400 }}>
        {props.submitting ? 'Booking...' : `Confirm Booking — ₹${finalPrice.toLocaleString('en-IN')}`}
      </button>
    </FadeUp>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (<div className="flex justify-between"><span className="font-body text-[13px]" style={{ color: 'var(--text-muted)', fontWeight: 300 }}>{label}</span><span className="font-body text-[14px]" style={{ color: 'var(--cream)', fontWeight: 300 }}>{value}</span></div>);
}
