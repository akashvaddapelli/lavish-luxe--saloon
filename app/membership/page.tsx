'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import FooterSection from '@/components/home/FooterSection';
import SectionHeading from '@/components/ui/SectionHeading';
import FadeUp from '@/components/ui/FadeUp';
import toast from 'react-hot-toast';

const tierGradients: Record<string, string> = {
  silver: 'linear-gradient(135deg, #6B6B6B 0%, #A8A8A8 50%, #7B7B7B 100%)',
  gold: 'linear-gradient(135deg, #A07C2E 0%, #E2C275 50%, #C9A84C 100%)',
  platinum: 'linear-gradient(135deg, #2C3E50 0%, #8FA5B7 50%, #4A6B8A 100%)',
};

export default function MembershipPage() {
  const [isAnnual, setIsAnnual] = useState(false);

  const { data: plans } = useQuery({
    queryKey: ['membership-plans'],
    queryFn: () => fetch('/api/membership/plans').then(r => r.json()),
  });

  const handleGetStarted = (tier: string) => {
    const label = tier.charAt(0).toUpperCase() + tier.slice(1);
    toast.success(`${label} membership will be available for purchase soon!`);
  };

  return (
    <Layout>
      <div className="pt-20 md:pt-28 pb-12 md:pb-20">
        <SectionHeading label="The Inner Circle" title="Membership Plans" subtitle="Unlock exclusive benefits with a LUXE membership." />

        <FadeUp className="flex items-center justify-center gap-3 mb-10">
          <span className="font-body text-[14px]" style={{ color: !isAnnual ? 'var(--clay)' : 'var(--text-muted)' }}>Monthly</span>
          <button onClick={() => setIsAnnual(!isAnnual)} className="relative w-14 h-7 rounded-full transition-colors" style={{ backgroundColor: isAnnual ? 'var(--clay)' : 'var(--bg-elevated)' }}>
            <motion.div className="absolute top-1 w-5 h-5 rounded-full" style={{ backgroundColor: isAnnual ? 'var(--bg-primary)' : 'var(--text-muted)' }} animate={{ left: isAnnual ? 32 : 4 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }} />
          </button>
          <span className="font-body text-[14px]" style={{ color: isAnnual ? 'var(--clay)' : 'var(--text-muted)' }}>
            Annual <span className="font-caption text-[10px] px-2 py-0.5 rounded-full ml-1" style={{ backgroundColor: 'var(--clay-subtle)', color: 'var(--clay)' }}>Save 17%</span>
          </span>
        </FadeUp>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6 max-w-5xl mx-auto px-4">
          {(plans ?? []).map((plan: any, i: number) => (
            <FadeUp key={plan.id} delay={i * 0.1}>
              <div className="relative rounded-2xl overflow-hidden border transition-all duration-300 hover:-translate-y-2" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)' }}>
                <div className="h-2 w-full" style={{ background: tierGradients[plan.tier] ?? tierGradients.silver }} />
                <div className="p-6">
                  <h3 className="font-display text-xl capitalize mb-1" style={{ color: 'var(--text-primary)' }}>{plan.tier}</h3>
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="font-display text-3xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                      ₹{isAnnual ? Math.round((plan.priceAnnual ?? plan.priceMonthly * 10) / 12).toLocaleString('en-IN') : Number(plan.priceMonthly).toLocaleString('en-IN')}
                    </span>
                    <span className="font-body text-sm" style={{ color: 'var(--text-muted)' }}>/mo</span>
                  </div>
                  <ul className="space-y-2 mb-6">
                    {(plan.benefits ?? []).map((b: string, j: number) => (
                      <li key={j} className="flex items-start gap-2">
                        <Check size={14} className="mt-0.5 shrink-0" style={{ color: 'var(--clay)' }} />
                        <span className="font-body text-sm" style={{ color: 'var(--text-secondary)' }}>{b}</span>
                      </li>
                    ))}
                  </ul>
                  <button onClick={() => handleGetStarted(plan.tier)} className="w-full font-body text-sm py-3 rounded-full min-h-[48px]" style={{ backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)', fontWeight: 500 }}>
                    Get Started
                  </button>
                </div>
              </div>
            </FadeUp>
          ))}
          {!plans?.length && (
            <div className="col-span-3 text-center py-12">
              <p className="font-body text-sm" style={{ color: 'var(--text-muted)' }}>Membership plans coming soon.</p>
            </div>
          )}
        </div>
      </div>
      <FooterSection />
    </Layout>
  );
}
