import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Star, Award, Heart, Leaf } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import SectionHeading from '@/components/ui/SectionHeading';
import FadeUp from '@/components/ui/FadeUp';
import FooterSection from '@/components/home/FooterSection';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  const { data: stylists } = useQuery({
    queryKey: ['stylists-about'],
    queryFn: async () => {
      const { data, error } = await supabase.from('stylists').select('*').order('sort_order');
      if (error) throw error;
      return data;
    },
  });

  return (
    <Layout>
      <div className="pt-20 md:pt-28 pb-12 md:pb-20">
        {/* Hero */}
        <div className="relative h-[40vh] md:h-[50vh] flex items-center justify-center overflow-hidden mb-12">
          <img src="https://images.unsplash.com/photo-1622296089863-eb7fc530daa8?w=1200&q=80" alt="LUXE Salon Interior"
            className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(12,10,8,0.7) 0%, rgba(12,10,8,0.9) 100%)' }} />
          <div className="relative text-center px-4">
            <span className="font-caption text-[11px] uppercase tracking-[4px] block mb-3" style={{ color: 'var(--gold)' }}>Since 2008</span>
            <h1 className="font-display italic font-light text-[40px] md:text-[64px] leading-tight" style={{ color: 'var(--text-primary)' }}>
              The LUXE Story
            </h1>
          </div>
        </div>

        {/* Story */}
        <div className="max-w-3xl mx-auto px-4 mb-16">
          <FadeUp>
            <p className="font-body text-[15px] md:text-[16px] leading-relaxed mb-6" style={{ color: 'var(--text-secondary)' }}>
              Born in the heart of Mumbai in 2008, LUXE began as a vision to redefine grooming in India. We believed that everyone — regardless of gender — deserves a space where beauty meets artistry, where self-care becomes a ritual, not a routine.
            </p>
            <p className="font-body text-[15px] md:text-[16px] leading-relaxed mb-6" style={{ color: 'var(--text-secondary)' }}>
              Today, LUXE stands as a beacon of premium grooming, serving over 15,000 happy clients with 8 service categories spanning hair, skin, nails, spa, bridal, and more. Our team of 8+ expert stylists brings decades of combined experience and a passion for perfection.
            </p>
            <p className="font-body text-[15px] md:text-[16px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Every visit to LUXE is designed to transport you into a world of calm luxury — from the warm golden tones of our interiors to the personalized attention of our specialists. We use only cruelty-free, premium products because we believe beauty should never come at the cost of compassion.
            </p>
          </FadeUp>
        </div>

        {/* Values */}
        <div className="px-4 mb-16" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          <div className="max-w-5xl mx-auto py-12 md:py-16">
            <SectionHeading label="Our Values" title="What Drives Us" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { icon: Award, title: 'Excellence', desc: 'Every service executed to perfection by certified professionals.' },
                { icon: Heart, title: 'Inclusivity', desc: 'A welcoming space for all genders, ages, and backgrounds.' },
                { icon: Leaf, title: 'Sustainability', desc: 'Cruelty-free, eco-conscious products and practices.' },
                { icon: Star, title: 'Innovation', desc: 'Cutting-edge techniques blended with timeless artistry.' },
              ].map((v, i) => (
                <FadeUp key={i} delay={i * 0.08}>
                  <div className="rounded-xl p-6 border text-center" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
                    <v.icon size={28} className="mx-auto mb-3" style={{ color: 'var(--gold)' }} />
                    <h4 className="font-logo text-[12px] uppercase tracking-[2px] mb-2" style={{ color: 'var(--text-primary)' }}>{v.title}</h4>
                    <p className="font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>{v.desc}</p>
                  </div>
                </FadeUp>
              ))}
            </div>
          </div>
        </div>

        {/* Team */}
        <div className="px-4">
          <SectionHeading label="The Artists" title="Our Expert Stylists" subtitle="Meet the talented professionals behind every transformation." />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {stylists?.map((stylist, i) => (
              <FadeUp key={stylist.id} delay={i * 0.06}>
                <div className="rounded-xl overflow-hidden border group" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
                  <div className="h-56 md:h-64 flex items-center justify-center" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                    <span className="font-display text-[56px] font-light transition-all duration-500 group-hover:scale-110 group-active:scale-110"
                      style={{ color: 'var(--gold-dark)', filter: 'grayscale(100%)', WebkitFilter: 'grayscale(100%)' }}>
                      {stylist.name.charAt(0)}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-[22px] mb-1" style={{ color: 'var(--text-primary)' }}>{stylist.name}</h3>
                    <p className="font-caption text-[11px] uppercase tracking-[1.5px] mb-2" style={{ color: 'var(--gold)' }}>{stylist.role}</p>
                    <div className="flex items-center gap-1.5 mb-3">
                      <Star size={14} fill="var(--gold)" strokeWidth={0} />
                      <span className="font-body text-[13px]" style={{ color: 'var(--text-secondary)' }}>{stylist.rating} · {stylist.experience_years}+ years</span>
                    </div>
                    {stylist.specialities && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {(stylist.specialities as string[]).slice(0, 3).map(s => (
                          <span key={s} className="font-caption text-[10px] uppercase tracking-[1px] px-2 py-1 rounded-full"
                            style={{ backgroundColor: 'var(--gold-subtle)', color: 'var(--gold)' }}>{s}</span>
                        ))}
                      </div>
                    )}
                    <p className="font-body text-[13px] line-clamp-2 mb-4" style={{ color: 'var(--text-muted)' }}>{stylist.bio}</p>
                    <Link to={`/book`} className="font-logo text-[10px] uppercase tracking-[2px] min-h-[44px] flex items-center justify-center rounded-full border transition-colors"
                      style={{ borderColor: 'var(--gold-border-strong)', color: 'var(--gold)' }}>
                      Book with {stylist.name.split(' ')[0]} →
                    </Link>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </div>
      <FooterSection />
    </Layout>
  );
}
