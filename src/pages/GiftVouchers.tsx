import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { supabase } from '@/integrations/supabase/client';
import { Gift } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import SectionHeading from '@/components/ui/SectionHeading';
import FadeUp from '@/components/ui/FadeUp';
import FooterSection from '@/components/home/FooterSection';
import toast from 'react-hot-toast';

const amounts = [500, 1000, 2000, 5000];

const voucherSchema = z.object({
  recipient_name: z.string().min(2, 'Name required'),
  recipient_email: z.string().email('Valid email required'),
  personal_message: z.string().max(150).optional(),
});

type VoucherForm = z.infer<typeof voucherSchema>;

export default function GiftVouchersPage() {
  const [selectedAmount, setSelectedAmount] = useState(1000);
  const [customAmount, setCustomAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkCode, setCheckCode] = useState('');
  const [balance, setBalance] = useState<number | null>(null);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<VoucherForm>({
    resolver: zodResolver(voucherSchema),
  });

  const finalAmount = customAmount ? parseInt(customAmount) : selectedAmount;

  const onPurchase = async (data: VoucherForm) => {
    if (!finalAmount || finalAmount < 100) { toast.error('Minimum ₹100'); return; }
    setLoading(true);
    const { error } = await supabase.from('gift_vouchers').insert({
      recipient_name: data.recipient_name,
      recipient_email: data.recipient_email,
      personal_message: data.personal_message || null,
      amount: finalAmount,
      balance: finalAmount,
    });
    setLoading(false);
    if (error) { toast.error('Failed to create voucher'); return; }
    toast.success('Gift voucher created! 🎁');
    reset();
  };

  const onCheckBalance = async () => {
    if (!checkCode) return;
    const { data, error } = await supabase.from('gift_vouchers').select('balance, amount').eq('code', checkCode.toUpperCase()).single();
    if (error || !data) { toast.error('Voucher not found'); setBalance(null); return; }
    setBalance(Number(data.balance));
  };

  const inputStyle = { backgroundColor: 'var(--bg-input)', borderColor: 'var(--gold-border)', color: 'var(--text-primary)' };

  return (
    <Layout>
      <div className="pt-20 md:pt-28 pb-12 md:pb-20 px-4">
        <SectionHeading label="The Perfect Gift" title="Gift Vouchers" subtitle="Give the gift of beauty and self-care." />

        <div className="max-w-2xl mx-auto">
          {/* Purchase */}
          <FadeUp>
            <div className="rounded-xl p-6 border mb-8" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
              <div className="flex items-center gap-2 mb-5">
                <Gift size={20} style={{ color: 'var(--gold)' }} />
                <h3 className="font-logo text-[12px] uppercase tracking-[2px]" style={{ color: 'var(--gold)' }}>Purchase a Voucher</h3>
              </div>

              {/* Amount selection */}
              <div className="grid grid-cols-4 gap-2 mb-4">
                {amounts.map(amt => (
                  <button key={amt} onClick={() => { setSelectedAmount(amt); setCustomAmount(''); }}
                    className="font-display text-[18px] py-3 rounded-lg min-h-[48px] transition-all"
                    style={{
                      backgroundColor: selectedAmount === amt && !customAmount ? 'var(--gold)' : 'var(--bg-elevated)',
                      color: selectedAmount === amt && !customAmount ? 'var(--bg-primary)' : 'var(--text-secondary)',
                      border: '1px solid var(--gold-border)',
                    }}>₹{amt.toLocaleString('en-IN')}</button>
                ))}
              </div>
              <input value={customAmount} onChange={e => { setCustomAmount(e.target.value); setSelectedAmount(0); }}
                className="w-full h-12 px-4 rounded-lg border font-body text-[15px] focus:outline-none mb-5" style={inputStyle} placeholder="Or enter custom amount (₹)" type="number" />

              <form onSubmit={handleSubmit(onPurchase)} className="space-y-4">
                <div>
                  <label className="font-caption text-[11px] uppercase tracking-[1.5px] block mb-2" style={{ color: 'var(--gold)' }}>Recipient Name *</label>
                  <input {...register('recipient_name')} className="w-full h-12 px-4 rounded-lg border font-body text-[15px] focus:outline-none" style={inputStyle} />
                  {errors.recipient_name && <p className="font-body text-[12px] mt-1" style={{ color: 'var(--error)' }}>{errors.recipient_name.message}</p>}
                </div>
                <div>
                  <label className="font-caption text-[11px] uppercase tracking-[1.5px] block mb-2" style={{ color: 'var(--gold)' }}>Recipient Email *</label>
                  <input {...register('recipient_email')} type="email" className="w-full h-12 px-4 rounded-lg border font-body text-[15px] focus:outline-none" style={inputStyle} />
                  {errors.recipient_email && <p className="font-body text-[12px] mt-1" style={{ color: 'var(--error)' }}>{errors.recipient_email.message}</p>}
                </div>
                <div>
                  <label className="font-caption text-[11px] uppercase tracking-[1.5px] block mb-2" style={{ color: 'var(--gold)' }}>Personal Message</label>
                  <textarea {...register('personal_message')} rows={2} className="w-full px-4 py-3 rounded-lg border font-body text-[15px] focus:outline-none resize-none" style={inputStyle} placeholder="Add a personal touch..." />
                </div>
                <button type="submit" disabled={loading}
                  className="w-full font-logo text-[12px] uppercase tracking-[2px] py-3.5 rounded-full min-h-[48px] relative overflow-hidden disabled:opacity-50"
                  style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}>
                  <span className="relative z-10">{loading ? 'Creating...' : `Purchase ₹${finalAmount.toLocaleString('en-IN')} Voucher`}</span>
                </button>
              </form>
            </div>
          </FadeUp>

          {/* Check Balance */}
          <FadeUp delay={0.1}>
            <div className="rounded-xl p-6 border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
              <h3 className="font-logo text-[12px] uppercase tracking-[2px] mb-4" style={{ color: 'var(--gold)' }}>Check Voucher Balance</h3>
              <div className="flex gap-3">
                <input value={checkCode} onChange={e => setCheckCode(e.target.value)}
                  className="flex-1 h-12 px-4 rounded-lg border font-body text-[15px] focus:outline-none uppercase" style={inputStyle} placeholder="Enter voucher code" />
                <button onClick={onCheckBalance}
                  className="font-logo text-[11px] uppercase tracking-[2px] px-5 py-3 rounded-lg min-h-[48px]"
                  style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}>Check</button>
              </div>
              {balance !== null && (
                <div className="mt-4 text-center">
                  <span className="font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>Remaining Balance</span>
                  <span className="font-display font-semibold text-[36px] block" style={{ color: 'var(--gold)' }}>₹{balance.toLocaleString('en-IN')}</span>
                </div>
              )}
            </div>
          </FadeUp>
        </div>
      </div>
      <FooterSection />
    </Layout>
  );
}
