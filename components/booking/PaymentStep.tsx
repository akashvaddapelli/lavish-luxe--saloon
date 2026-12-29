'use client';
import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { Clock, AlertCircle, Percent, Tag, Inbox } from 'lucide-react';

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
  onApplyCoupon: (code?: string) => void;
  couponApplied: boolean;
  submitting: boolean;
  onSubmit: () => void;
}

interface Offer {
  code: string;
  discountType: 'percent' | 'flat';
  discountValue: number;
  minOrderValue: number | null;
  maxDiscount: number | null;
  validUntil: string | null;
  description: string;
}

export default function PaymentStep(props: Props) {
  const finalPrice = Math.max(0, props.totalPrice - props.discount);
  const [offers, setOffers] = useState<Offer[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/coupons/active')
      .then(res => (res.ok ? res.json() : Promise.reject()))
      .then(data => { if (!cancelled) setOffers(Array.isArray(data) ? data : []); })
      .catch(() => { if (!cancelled) setOffers(null); });
    return () => { cancelled = true; };
  }, []);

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

      <div className="rounded-xl p-5 mb-5 space-y-3 border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)' }}>
        <div className="space-y-2">
          {props.selectedServices.map(s => (
            <div key={s.id} className="flex justify-between items-center">
              <div>
                <span className="font-body text-sm block" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{s.name}</span>
                <span className="font-body text-xs flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                  <Clock size={11} /> {s.durationMinutes} min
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

      <div className="rounded-xl p-4 mb-5 border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)' }}>
        <label className="font-body text-xs block mb-3" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
          Coupon / Gift Voucher
        </label>
        <div className="flex gap-2">
          <input
            value={props.couponCode}
            onChange={e => props.onCouponChange(e.target.value.toUpperCase())}
            className="flex-1 h-11 px-4 rounded-xl border font-body text-sm uppercase tracking-wider focus:outline-none"
            style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
            placeholder="ENTER CODE"
            disabled={props.couponApplied}
          />
          <button
            onClick={() => props.onApplyCoupon()}
            disabled={!props.couponCode || props.couponApplied}
            className="font-body text-sm px-5 rounded-xl disabled:opacity-50 transition-all min-h-[44px]"
            style={{
              backgroundColor: props.couponApplied ? 'rgba(76,175,128,0.15)' : 'var(--clay)',
              color: props.couponApplied ? 'var(--success-text)' : 'var(--text-on-clay)',
              fontWeight: 500,
            }}
          >
            {props.couponApplied ? '✓ Applied' : 'Apply'}
          </button>
        </div>

        {offers !== null && (
          <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--border-default)' }}>
            <span className="font-body text-xs block mb-3" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
              Available Offers
            </span>

            {offers.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-4 text-center">
                <Inbox size={20} style={{ color: 'var(--text-secondary)' }} />
                <p className="font-body text-xs" style={{ color: 'var(--text-secondary)' }}>
                  No offers available right now.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {offers.map(offer => (
                  <div
                    key={offer.code}
                    className="rounded-xl p-3 border flex items-center justify-between gap-3"
                    style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--clay-border)' }}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="rounded-full p-2 shrink-0" style={{ backgroundColor: 'var(--clay-subtle)' }}>
                        {offer.discountType === 'percent'
                          ? <Percent size={14} style={{ color: 'var(--clay)' }} />
                          : <Tag size={14} style={{ color: 'var(--clay)' }} />}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-body text-sm tracking-wide truncate" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                            {offer.code}
                          </span>
                          <span
                            className="font-body text-[10px] px-2 py-0.5 rounded-full shrink-0"
                            style={{ backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)', fontWeight: 600 }}
                          >
                            {offer.discountType === 'percent' ? `${offer.discountValue}% OFF` : `₹${offer.discountValue} OFF`}
                          </span>
                        </div>
                        <p className="font-body text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                          {offer.description}
                        </p>
                        {offer.validUntil && (
                          <p className="font-body text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)', opacity: 0.8 }}>
                            Valid until {format(new Date(offer.validUntil), 'MMM d')}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => props.onApplyCoupon(offer.code)}
                      disabled={props.couponApplied}
                      className="font-body text-xs px-3.5 py-2 rounded-xl disabled:opacity-50 transition-all shrink-0"
                      style={{
                        backgroundColor: props.couponApplied && props.couponCode === offer.code ? 'rgba(76,175,128,0.15)' : 'var(--clay)',
                        color: props.couponApplied && props.couponCode === offer.code ? 'var(--success-text)' : 'var(--text-on-clay)',
                        fontWeight: 500,
                      }}
                    >
                      {props.couponApplied && props.couponCode === offer.code ? '✓ Applied' : 'Apply'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-start gap-3 p-4 rounded-xl mb-6" style={{ backgroundColor: 'var(--clay-subtle)', border: '1px solid var(--clay-border)' }}>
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
