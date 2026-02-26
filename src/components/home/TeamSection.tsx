import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Star } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading';
import FadeUp from '../ui/FadeUp';

export default function TeamSection() {
  const { data: stylists } = useQuery({
    queryKey: ['stylists-home'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stylists')
        .select('*')
        .order('sort_order')
        .limit(4);
      if (error) throw error;
      return data;
    },
  });

  return (
    <section className="py-12 md:py-20 px-4 md:px-10">
      <SectionHeading
        label="Our Experts"
        title="Meet the Team"
        subtitle="Skilled professionals dedicated to making you look and feel extraordinary."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 max-w-6xl mx-auto">
        {stylists?.map((stylist, i) => (
          <FadeUp key={stylist.id} delay={i * 0.08}>
            <div
              className="rounded-xl overflow-hidden border transition-all duration-300 group"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}
            >
              {/* Avatar placeholder */}
              <div
                className="h-48 md:h-56 flex items-center justify-center"
                style={{ backgroundColor: 'var(--bg-elevated)' }}
              >
                <span className="font-display text-[48px] font-light" style={{ color: 'var(--gold-dark)' }}>
                  {stylist.name.charAt(0)}
                </span>
              </div>

              <div className="p-4 md:p-5">
                <h3 className="font-display text-[20px] md:text-[22px]" style={{ color: 'var(--text-primary)' }}>
                  {stylist.name}
                </h3>
                <p className="font-caption text-[11px] uppercase tracking-[1.5px] mb-2" style={{ color: 'var(--gold)' }}>
                  {stylist.role}
                </p>
                <div className="flex items-center gap-1.5 mb-2">
                  <Star size={14} fill="var(--gold)" strokeWidth={0} />
                  <span className="font-body text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                    {stylist.rating} ({stylist.total_reviews} reviews)
                  </span>
                </div>
                <p className="font-body text-[13px] line-clamp-2" style={{ color: 'var(--text-muted)' }}>
                  {stylist.bio}
                </p>
              </div>
            </div>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}
