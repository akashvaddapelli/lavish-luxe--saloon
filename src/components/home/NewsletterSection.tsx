import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import toast from 'react-hot-toast';
import FadeUp from '../ui/FadeUp';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) { toast.error('Please enter a valid email'); return; }
    setLoading(true);
    const { error } = await supabase.from('newsletter_subscribers').insert({ email });
    setLoading(false);
    if (error?.code === '23505') { toast("You're already subscribed!"); }
    else if (error) { toast.error('Something went wrong. Try again.'); }
    else { toast.success('Welcome! Check inbox for your 10% discount.'); setEmail(''); }
  };

  return (
    <section className="py-14 md:py-20 px-4">
      <FadeUp className="max-w-xl mx-auto text-center">
        <div className="glass-card p-8 md:p-12">
          <h3 className="font-display italic font-light text-[28px] md:text-[36px] mb-3" style={{ color: 'var(--cream)' }}>
            Stay in the Loop
          </h3>
          <p className="font-body text-[14px] mb-6" style={{ color: 'var(--text-secondary)', fontWeight: 300 }}>
            Get beauty tips, early access to new services, and a 10% discount on your first visit.
          </p>
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email address"
              className="flex-1 h-12 px-5 rounded-full border font-body text-[14px] focus:outline-none transition-all"
              style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--sage-border)', color: 'var(--cream)', fontWeight: 300 }} />
            <button type="submit" disabled={loading}
              className="font-body text-[11px] tracking-[3px] uppercase px-6 py-3 rounded-full min-h-[48px] disabled:opacity-50 transition-all duration-200 hover:scale-[1.015]"
              style={{ background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))', color: 'var(--text-on-sage)', fontWeight: 400 }}>
              {loading ? '...' : 'Subscribe'}
            </button>
          </form>
          <p className="font-body text-[12px] mt-4" style={{ color: 'var(--text-muted)', fontWeight: 300 }}>No spam. Unsubscribe anytime.</p>
        </div>
      </FadeUp>
    </section>
  );
}
