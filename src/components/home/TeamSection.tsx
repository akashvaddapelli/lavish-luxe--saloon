import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Star } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading';
import FadeUp from '../ui/FadeUp';

export default function TeamSection() {
  const { data: stylists } = useQuery({
    queryKey: ['stylists-home'],
    queryFn: async () => {
      const { data, error } = await supabase.from('stylists').select('*').order('sort_order').limit(4);
      if (error) throw error;
      return data;
    },
  });

  return (
    <section className="py-14 md:py-20 px-4 md:px-8">
      <SectionHeading label="Our Experts" title="Meet the Team" subtitle="Skilled professionals dedicated to making you look and feel extraordinary." />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 max-w-[1200px] mx-auto">
        {stylists?.map((stylist, i) => (
          <FadeUp key={stylist.id} delay={i * 0.06}>
            <div
              className="rounded-[24px] overflow-hidden transition-all duration-300 hover:-translate-y-[2px] hover:shadow-card-hover"
              style={{ backgroundColor: 'var(--bg-surface)', boxShadow: 'var(--shadow-card)' }}
            >
              <div className="h-52 md:h-60 flex items-center justify-center" style={{ backgroundColor: 'var(--sage-subtle)' }}>
                <span className="font-display text-[48px] font-light" style={{ color: 'var(--sage)' }}>
                  {stylist.name.charAt(0)}
                </span>
              </div>
              <div className="p-5">
                <h3 className="font-display text-[20px]" style={{ color: 'var(--text-primary)' }}>{stylist.name}</h3>
                <p className="font-body text-[12px] mb-2" style={{ color: 'var(--text-secondary)' }}>{stylist.role}</p>
                <div className="flex items-center gap-1.5 mb-2">
                  <Star size={14} fill="var(--sage)" stroke="var(--sage)" />
                  <span className="font-body text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                    {stylist.rating} ({stylist.total_reviews} reviews)
                  </span>
                </div>
                <p className="font-body text-[13px] line-clamp-2" style={{ color: 'var(--text-muted)' }}>{stylist.bio}</p>
              </div>
            </div>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}
