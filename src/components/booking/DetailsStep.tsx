import { format } from 'date-fns';
import FadeUp from '@/components/ui/FadeUp';

interface Props {
  selectedService: any;
  selectedStylist: any;
  selectedDate: Date;
  selectedTime: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  specialRequests: string;
  onNameChange: (v: string) => void;
  onPhoneChange: (v: string) => void;
  onEmailChange: (v: string) => void;
  onRequestsChange: (v: string) => void;
  onContinue: () => void;
}

const inputStyle = {
  backgroundColor: 'var(--bg-input)',
  borderColor: 'var(--gold-border)',
  color: 'var(--text-primary)',
};

export default function DetailsStep(props: Props) {
  const { selectedService, selectedStylist, selectedDate, selectedTime } = props;

  return (
    <FadeUp>
      <h3 className="font-display text-[24px] mb-4" style={{ color: 'var(--text-primary)' }}>Your Details</h3>

      {/* Summary */}
      <div className="rounded-xl p-4 mb-6 space-y-2" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--gold-border)' }}>
        <SummaryRow label="Service" value={selectedService?.name} />
        {selectedStylist && <SummaryRow label="Stylist" value={selectedStylist.name} />}
        <SummaryRow label="Date" value={format(selectedDate, 'EEE, MMM d')} />
        <SummaryRow label="Time" value={selectedTime || ''} />
        <div className="flex justify-between pt-2 border-t" style={{ borderColor: 'var(--gold-border)' }}>
          <span className="font-body text-[14px] font-medium" style={{ color: 'var(--text-primary)' }}>Total</span>
          <span className="font-display font-semibold text-[22px]" style={{ color: 'var(--gold)' }}>
            ₹{Number(selectedService?.price || 0).toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      <div className="space-y-4">
        <FloatInput label="Name *" value={props.customerName} onChange={props.onNameChange} placeholder="Your full name" />
        <FloatInput label="Phone *" value={props.customerPhone} onChange={props.onPhoneChange} placeholder="+91 98765 43210" />
        <FloatInput label="Email" value={props.customerEmail} onChange={props.onEmailChange} placeholder="your@email.com" />
        <div>
          <label className="font-caption text-[11px] uppercase tracking-[1.5px] block mb-2" style={{ color: 'var(--gold)' }}>Special Requests</label>
          <textarea value={props.specialRequests} onChange={e => props.onRequestsChange(e.target.value)}
            className="w-full h-24 px-4 py-3 rounded-lg border font-body text-[15px] focus:outline-none resize-none" style={inputStyle} placeholder="Any preferences..." />
        </div>
      </div>

      <button onClick={props.onContinue} disabled={!props.customerName || !props.customerPhone}
        className="w-full font-logo text-[12px] uppercase tracking-[2px] py-3.5 rounded-full mt-6 min-h-[48px] disabled:opacity-50"
        style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}>
        Review & Pay
      </button>
    </FadeUp>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>{label}</span>
      <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>{value}</span>
    </div>
  );
}

function FloatInput({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative">
      <label className="font-caption text-[11px] uppercase tracking-[1.5px] block mb-2" style={{ color: 'var(--gold)' }}>{label}</label>
      <input value={value} onChange={e => onChange(e.target.value)}
        className="w-full h-12 px-4 rounded-lg border font-body text-[15px] focus:outline-none"
        style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--gold-border)', color: 'var(--text-primary)' }}
        placeholder={placeholder} />
    </div>
  );
}
