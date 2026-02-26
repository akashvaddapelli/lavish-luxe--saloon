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
        <h3 className="font-display font-light text-[28px] md:text-[36px] mb-3" style={{ color: 'var(--text-primary)' }}>
          Stay in the Loop
        </h3>
        <p className="font-body text-[14px] mb-6" style={{ color: 'var(--text-secondary)' }}>
          Get beauty tips, early access to new services, and a 10% discount on your first visit.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email address"
            className="flex-1 h-12 px-5 rounded-full border font-body text-[14px] focus:outline-none transition-all"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }} />
          <button type="submit" disabled={loading}
            className="font-body text-[14px] px-6 py-3 rounded-full min-h-[48px] disabled:opacity-50 transition-all duration-200 hover:scale-[1.015]"
            style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-primary)' }}>
            {loading ? '...' : 'Subscribe'}
          </button>
        </form>
        <p className="font-body text-[12px] mt-4" style={{ color: 'var(--text-muted)' }}>No spam. Unsubscribe anytime.</p>
      </FadeUp>
    </section>
  );
}
