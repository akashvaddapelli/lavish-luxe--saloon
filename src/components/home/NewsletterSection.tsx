import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import toast from 'react-hot-toast';
import FadeUp from '../ui/FadeUp';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email');
      return;
    }
    setLoading(true);
    const { error } = await supabase.from('newsletter_subscribers').insert({ email });
    setLoading(false);
    if (error?.code === '23505') {
      toast("You're already subscribed! ✦");
    } else if (error) {
      toast.error('Something went wrong. Try again.');
    } else {
      toast.success('Welcome! Check inbox for your 10% discount 🎁');
      setEmail('');
    }
  };

  return (
    <section className="py-12 md:py-16 px-4" style={{ background: 'linear-gradient(135deg, var(--bg-card) 0%, var(--bg-elevated) 100%)' }}>
      <FadeUp className="max-w-xl mx-auto text-center">
        <span className="font-caption text-[11px] uppercase tracking-[3px] block mb-3" style={{ color: 'var(--gold)' }}>
          ✦ Join the Inner Circle
        </span>
        <h3 className="font-display italic font-light text-[28px] md:text-[36px] mb-3" style={{ color: 'var(--text-primary)' }}>
          Exclusive Offers Await
        </h3>
        <p className="font-body text-[14px] mb-6" style={{ color: 'var(--text-secondary)' }}>
          Get beauty tips, early access to new services, and a 10% discount on your first visit.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Your email address"
            className="flex-1 h-12 px-4 rounded-full border font-body text-[15px] focus:outline-none transition-all"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--gold-border)',
              color: 'var(--text-primary)',
            }}
          />
          <button
            type="submit"
            disabled={loading}
            className="font-logo text-[11px] uppercase tracking-[2px] px-6 py-3 rounded-full min-h-[48px] relative overflow-hidden disabled:opacity-50"
            style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}
          >
            <span className="relative z-10">{loading ? '...' : 'Subscribe'}</span>
            <span className="absolute inset-0" style={{
              background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.18) 50%, transparent 80%)',
              backgroundSize: '250% 100%',
              animation: 'btnShimmer 3.5s ease infinite',
            }} />
          </button>
        </form>

        <p className="font-body text-[12px] mt-4" style={{ color: 'var(--text-muted)' }}>
          🔒 No spam. Unsubscribe anytime.
        </p>
      </FadeUp>
    </section>
  );
}
