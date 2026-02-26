import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import SectionHeading from '../ui/SectionHeading';
import FadeUp from '../ui/FadeUp';

export default function CategoriesSection() {
  const { data: categories } = useQuery({
    queryKey: ['service-categories'],
    queryFn: async () => {
      const { data, error } = await supabase.from('service_categories').select('*').order('sort_order');
      if (error) throw error;
      return data;
    },
  });

  return (
    <section className="py-14 md:py-20 px-4 md:px-8">
      <SectionHeading label="What We Offer" title="Our Services" subtitle="From hair transformations to bridal perfection — every service crafted with precision." />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 max-w-[1200px] mx-auto">
        {categories?.map((cat, i) => (
          <FadeUp key={cat.id} delay={i * 0.05}>
            <Link to={`/services?category=${cat.slug}`}>
              <div
                className="rounded-[24px] p-5 md:p-6 text-center transition-all duration-300 hover:shadow-card-hover hover:-translate-y-[2px] min-h-[120px] flex flex-col items-center justify-center"
                style={{ backgroundColor: 'var(--bg-surface)', boxShadow: 'var(--shadow-card)' }}
              >
                <span className="text-3xl mb-3 block">{cat.icon}</span>
                <h3 className="font-body text-[13px] font-medium" style={{ color: 'var(--text-primary)' }}>
                  {cat.name}
                </h3>
                {cat.description && (
                  <p className="font-body text-[12px] mt-1 line-clamp-2" style={{ color: 'var(--text-muted)' }}>
                    {cat.description}
                  </p>
                )}
              </div>
            </Link>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}
