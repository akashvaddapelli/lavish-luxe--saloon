import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Check, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import Layout from '@/components/layout/Layout';
import SectionHeading from '@/components/ui/SectionHeading';
import FadeUp from '@/components/ui/FadeUp';
import FooterSection from '@/components/home/FooterSection';

const tierGradients: Record<string, string> = {
  silver: 'linear-gradient(135deg, #6B6B6B 0%, #A8A8A8 50%, #7B7B7B 100%)',
  gold: 'linear-gradient(135deg, #A07C2E 0%, #E2C275 50%, #C9A84C 100%)',
  platinum: 'linear-gradient(135deg, #2C3E50 0%, #8FA5B7 50%, #4A6B8A 100%)',
};

export default function MembershipPage() {
  const [isAnnual, setIsAnnual] = useState(false);

  const { data: plans } = useQuery({
    queryKey: ['membership-plans'],
    queryFn: async () => {
      const { data, error } = await supabase.from('membership_plans').select('*').order('price_monthly');
      if (error) throw error;
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });

  return (
    <Layout>
      <div className="pt-20 md:pt-28 pb-12 md:pb-20">
        <SectionHeading label="The Inner Circle" title="Membership Plans" subtitle="Unlock exclusive benefits with a LUXE membership." />

        {/* Annual Toggle */}
        <FadeUp className="flex items-center justify-center gap-3 mb-10">
          <span className="font-body text-[14px]" style={{ color: !isAnnual ? 'var(--gold)' : 'var(--text-muted)' }}>Monthly</span>
          <button
            onClick={() => setIsAnnual(!isAnnual)}
            className="relative w-14 h-7 rounded-full transition-colors"
            style={{ backgroundColor: isAnnual ? 'var(--gold)' : 'var(--bg-elevated)' }}
          >
            <motion.div
              className="absolute top-1 w-5 h-5 rounded-full"
              style={{ backgroundColor: isAnnual ? 'var(--bg-primary)' : 'var(--text-muted)' }}
              animate={{ left: isAnnual ? 32 : 4 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            />
          </button>
          <span className="font-body text-[14px]" style={{ color: isAnnual ? 'var(--gold)' : 'var(--text-muted)' }}>
            Annual <span className="font-caption text-[10px] px-2 py-0.5 rounded-full ml-1" style={{ backgroundColor: 'var(--gold-subtle)', color: 'var(--gold)' }}>Save 17%</span>
          </span>
        </FadeUp>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6 max-w-5xl mx-auto px-4">
          {plans?.map((plan, i) => (
            <FadeUp key={plan.id} delay={i * 0.1}>
              <div
                className="relative rounded-2xl overflow-hidden border transition-all duration-300 hover:-translate-y-2"
                style={{
                  borderColor: plan.is_popular ? 'var(--gold)' : 'var(--gold-border)',
                  boxShadow: plan.is_popular ? 'var(--shadow-gold)' : 'var(--shadow-card)',
                }}
              >
                {plan.is_popular && (
                  <div className="badge-popular text-center py-1.5 font-caption text-[10px] uppercase tracking-[2px]"
                    style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}>
                    ⭐ Most Popular
                  </div>
                )}

                {/* Card Face */}
                <div className="p-6 md:p-8" style={{ backgroundColor: 'var(--bg-card)' }}>
                  {/* Tier Badge */}
                  <div className="w-16 h-10 rounded-lg mb-4 flex items-center justify-center"
                    style={{ background: tierGradients[plan.tier] || tierGradients.gold }}>
                    <span className="font-logo text-[10px] uppercase tracking-[2px] text-white">{plan.tier}</span>
                  </div>

                  <h3 className="font-display text-[28px] mb-1" style={{ color: 'var(--text-primary)' }}>{plan.name}</h3>

                  <div className="mb-5">
                    <span className="font-display font-semibold text-[36px]" style={{ color: 'var(--gold)' }}>
                      ₹{isAnnual ? Number(plan.price_annual || 0).toLocaleString('en-IN') : Number(plan.price_monthly).toLocaleString('en-IN')}
                    </span>
                    <span className="font-body text-[13px] ml-1" style={{ color: 'var(--text-muted)' }}>
                      /{isAnnual ? 'year' : 'month'}
                    </span>
                  </div>

                  <div className="space-y-3 mb-6">
                    {plan.benefits?.map((benefit, bi) => (
                      <div key={bi} className="flex items-start gap-2">
                        <Check size={16} className="shrink-0 mt-0.5" style={{ color: 'var(--gold)' }} />
                        <span className="font-body text-[13px]" style={{ color: 'var(--text-secondary)' }}>{benefit}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    className="w-full font-logo text-[11px] uppercase tracking-[2px] py-3 rounded-full min-h-[48px] relative overflow-hidden transition-all"
                    style={{
                      backgroundColor: plan.is_popular ? 'var(--gold)' : 'transparent',
                      color: plan.is_popular ? 'var(--bg-primary)' : 'var(--gold)',
                      border: plan.is_popular ? 'none' : '1px solid var(--gold-border-strong)',
                    }}
                  >
                    <span className="relative z-10">Join {plan.name}</span>
                    {plan.is_popular && (
                      <span className="absolute inset-0" style={{
                        background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.18) 50%, transparent 80%)',
                        backgroundSize: '250% 100%',
                        animation: 'btnShimmer 3.5s ease infinite',
                      }} />
                    )}
                  </button>
                </div>
              </div>
            </FadeUp>
          ))}
        </div>

        {/* Loyalty Points Info */}
        <div className="max-w-3xl mx-auto mt-16 px-4">
          <SectionHeading label="Rewards" title="Loyalty Points" subtitle="Earn points on every visit and redeem them for discounts." />
          <FadeUp>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { icon: '💰', text: '₹100 spent = 10 points' },
                { icon: '🎁', text: '500 points = ₹50 off next booking' },
                { icon: '👥', text: 'Refer a friend = 200 points' },
                { icon: '🎂', text: 'Birthday month = 2× points' },
              ].map((rule, i) => (
                <div key={i} className="flex items-center gap-3 p-4 rounded-xl border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
                  <span className="text-2xl">{rule.icon}</span>
                  <span className="font-body text-[14px]" style={{ color: 'var(--text-primary)' }}>{rule.text}</span>
                </div>
              ))}
            </div>
          </FadeUp>
        </div>
      </div>
      <FooterSection />
    </Layout>
  );
}
