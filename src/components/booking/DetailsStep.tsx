import { format } from 'date-fns';
import FadeUp from '@/components/ui/FadeUp';

interface Props { selectedService: any; selectedStylist: any; selectedDate: Date; selectedTime: string | null; customerName: string; customerPhone: string; customerEmail: string; specialRequests: string; onNameChange: (v: string) => void; onPhoneChange: (v: string) => void; onEmailChange: (v: string) => void; onRequestsChange: (v: string) => void; onContinue: () => void; }

export default function DetailsStep(props: Props) {
  const { selectedService, selectedStylist, selectedDate, selectedTime } = props;
  return (
    <FadeUp>
      <h3 className="font-display italic text-[24px] mb-5" style={{ color: 'var(--cream)' }}>Your Details</h3>
      <div className="glass-card p-4 mb-6 space-y-2">
        <Row label="Service" value={selectedService?.name} />
        {selectedStylist && <Row label="Stylist" value={selectedStylist.name} />}
        <Row label="Date" value={format(selectedDate, 'EEE, MMM d')} />
        <Row label="Time" value={selectedTime || ''} />
        <div className="flex justify-between pt-2 border-t" style={{ borderColor: 'var(--sage-border)' }}>
          <span className="font-body text-[14px]" style={{ color: 'var(--cream)', fontWeight: 400 }}>Total</span>
          <span className="font-display text-[20px]" style={{ color: 'var(--sage)', fontWeight: 600 }}>₹{Number(selectedService?.price || 0).toLocaleString('en-IN')}</span>
        </div>
      </div>
      <div className="space-y-4">
        <Field label="Name *" value={props.customerName} onChange={props.onNameChange} placeholder="Your full name" />
        <Field label="Phone *" value={props.customerPhone} onChange={props.onPhoneChange} placeholder="+91 98765 43210" />
        <Field label="Email" value={props.customerEmail} onChange={props.onEmailChange} placeholder="your@email.com" />
        <div>
          <label className="font-body text-[11px] tracking-[1px] uppercase block mb-2" style={{ color: 'var(--text-secondary)', fontWeight: 300 }}>Special Requests</label>
          <textarea value={props.specialRequests} onChange={e => props.onRequestsChange(e.target.value)}
            className="w-full h-24 px-4 py-3 rounded-[var(--r-md)] border font-body text-[14px] focus:outline-none resize-none transition-all"
            style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--sage-border)', color: 'var(--cream)', fontWeight: 300 }} placeholder="Any preferences..." />
        </div>
      </div>
      <button onClick={props.onContinue} disabled={!props.customerName || !props.customerPhone}
        className="w-full font-body text-[11px] tracking-[3px] uppercase py-3.5 rounded-full mt-6 min-h-[48px] disabled:opacity-50 transition-all hover:scale-[1.015]"
        style={{ background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))', color: 'var(--text-on-sage)', fontWeight: 400 }}>Review & Pay</button>
    </FadeUp>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (<div className="flex justify-between"><span className="font-body text-[13px]" style={{ color: 'var(--text-muted)', fontWeight: 300 }}>{label}</span><span className="font-body text-[14px]" style={{ color: 'var(--cream)', fontWeight: 300 }}>{value}</span></div>);
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div>
      <label className="font-body text-[11px] tracking-[1px] uppercase block mb-2" style={{ color: 'var(--text-secondary)', fontWeight: 300 }}>{label}</label>
      <input value={value} onChange={e => onChange(e.target.value)}
        className="w-full h-12 px-4 rounded-[var(--r-md)] border font-body text-[14px] focus:outline-none transition-all"
        style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--sage-border)', color: 'var(--cream)', fontWeight: 300 }} placeholder={placeholder} />
    </div>
  );
}
