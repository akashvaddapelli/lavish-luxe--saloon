'use client';
import { useState } from 'react';
import { Gift } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import FooterSection from '@/components/home/FooterSection';
import SectionHeading from '@/components/ui/SectionHeading';
import FadeUp from '@/components/ui/FadeUp';
import toast from 'react-hot-toast';

const amounts = [500, 1000, 2000, 5000];

export default function GiftVouchersPage() {
  const [amount, setAmount] = useState<number>(1000);
  const [customAmount, setCustomAmount] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [senderName, setSenderName] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const finalAmount = customAmount ? parseInt(customAmount) : amount;

  const handlePurchase = async () => {
    if (!recipientName || !recipientEmail || !senderName) { toast.error('Please fill in all required fields'); return; }
    if (!finalAmount || finalAmount < 100) { toast.error('Minimum voucher amount is ₹100'); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    setLoading(false);
    toast.success('Gift voucher will be activated once payment is integrated!');
  };

  return (
    <Layout>
      <div className="pt-20 md:pt-28 pb-12 md:pb-20">
        <SectionHeading label="Give the Gift of Luxury" title="Gift Vouchers" subtitle="Share the LUMIÈRE experience with someone special." />

        <div className="max-w-lg mx-auto px-6">
          <FadeUp>
            <div className="rounded-2xl p-6 border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)' }}>
              <div className="w-12 h-12 rounded-full flex items-center justify-center mb-5" style={{ backgroundColor: 'var(--clay-subtle)' }}>
                <Gift size={22} style={{ color: 'var(--clay)' }} />
              </div>

              <div className="mb-5">
                <label className="font-body text-xs block mb-3" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Select Amount</label>
                <div className="grid grid-cols-4 gap-2 mb-3">
                  {amounts.map(a => (
                    <button key={a} onClick={() => { setAmount(a); setCustomAmount(''); }} className="py-2.5 rounded-xl font-body text-sm min-h-[44px]" style={{ backgroundColor: amount === a && !customAmount ? 'var(--clay)' : 'var(--bg-surface)', color: amount === a && !customAmount ? 'var(--text-on-clay)' : 'var(--text-secondary)', border: `1px solid ${amount === a && !customAmount ? 'var(--clay)' : 'var(--border-default)'}`, fontWeight: 500 }}>
                      ₹{a.toLocaleString('en-IN')}
                    </button>
                  ))}
                </div>
                <input value={customAmount} onChange={e => setCustomAmount(e.target.value.replace(/\D/g, ''))} placeholder="Custom amount (e.g. 1500)" className="w-full h-11 px-4 rounded-xl border font-body text-sm focus:outline-none" style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }} />
              </div>

              <div className="space-y-4 mb-6">
                <Field label="Recipient Name *" value={recipientName} onChange={setRecipientName} placeholder="For whom?" />
                <Field label="Recipient Email *" value={recipientEmail} onChange={setRecipientEmail} placeholder="recipient@email.com" type="email" />
                <Field label="Your Name *" value={senderName} onChange={setSenderName} placeholder="From?" />
                <div>
                  <label className="font-body text-xs block mb-2" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Personal Message (optional)</label>
                  <textarea value={message} onChange={e => setMessage(e.target.value)} rows={3} placeholder="A warm note..." className="w-full px-4 py-3 rounded-xl border font-body text-sm focus:outline-none resize-none" style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }} />
                </div>
              </div>

              <button onClick={handlePurchase} disabled={loading} className="w-full font-body text-sm py-3.5 rounded-full min-h-[52px] disabled:opacity-50" style={{ backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)', fontWeight: 500 }}>
                {loading ? 'Processing...' : `Purchase Voucher — ₹${finalAmount.toLocaleString('en-IN')}`}
              </button>
            </div>
          </FadeUp>
        </div>
      </div>
      <FooterSection />
    </Layout>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; placeholder: string; type?: string }) {
  return (
    <div>
      <label className="font-body text-xs block mb-2" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="w-full h-11 px-4 rounded-xl border font-body text-sm focus:outline-none" style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }} />
    </div>
  );
}
