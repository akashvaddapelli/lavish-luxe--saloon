import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import SectionHeading from '../ui/SectionHeading';
import FadeUp from '../ui/FadeUp';

const categoryImages: Record<string, string> = {
  hair: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600&q=80',
  skin: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&q=80',
  nails: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=600&q=80',
  mens: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&q=80',
  bridal: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&q=80',
  spa: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600&q=80',
  makeup: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600&q=80',
  wellness: 'https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=600&q=80',
};

function getCategoryImage(slug: string): string {
  const key = Object.keys(categoryImages).find(k => slug.toLowerCase().includes(k));
  return key ? categoryImages[key] : 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600&q=80';
}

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
    <section className="py-20 md:py-28 px-6 md:px-20" style={{ background: 'var(--bg-section)' }}>
      <SectionHeading label="What We Offer" title="Our Services" subtitle="Curated grooming experiences for every need — crafted with precision." />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5 max-w-[1200px] mx-auto">
        {categories?.map((cat, i) => (
          <FadeUp key={cat.id} delay={i * 0.05}>
            <Link to={`/services?category=${cat.slug}`}>
              <div className="group relative overflow-hidden transition-all duration-300 hover:-translate-y-[2px]" style={{ borderRadius: '28px 28px 24px 24px' }}>
                <div className="aspect-[3/4] overflow-hidden" style={{ borderRadius: '28px 28px 24px 24px' }}>
                  <img
                    src={getCategoryImage(cat.slug)}
                    alt={cat.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    style={{ filter: 'saturate(0.92)' }}
                  />
                  <div
                    className="absolute inset-0 flex flex-col justify-end p-5"
                    style={{ background: 'linear-gradient(to top, rgba(43,27,21,0.72) 0%, rgba(43,27,21,0.12) 50%, transparent 100%)', borderRadius: '28px 28px 24px 24px' }}
                  >
                    <h3 className="font-headline text-[16px] md:text-[18px]" style={{ color: '#FFFFFF', fontWeight: 600 }}>
                      {cat.name}
                    </h3>
                    {cat.description && (
                      <p className="font-body text-[12px] mt-1 line-clamp-2" style={{ color: 'rgba(255,255,255,0.7)', fontWeight: 300 }}>
                        {cat.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}
