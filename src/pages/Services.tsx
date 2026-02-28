import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSearchParams } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import SectionHeading from '@/components/ui/SectionHeading';
import ServiceCard from '@/components/ui/ServiceCard';
import FadeUp from '@/components/ui/FadeUp';
import FooterSection from '@/components/home/FooterSection';

export default function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'all';

  const { data: categories } = useQuery({
    queryKey: ['service-categories'],
    queryFn: async () => {
      const { data, error } = await supabase.from('service_categories').select('*').order('sort_order');
      if (error) throw error;
      return data;
    },
  });

  const { data: services } = useQuery({
    queryKey: ['services', activeCategory],
    queryFn: async () => {
      let query = supabase.from('services').select('*, service_categories(slug, icon)').order('sort_order');
      if (activeCategory !== 'all') {
        const cat = categories?.find(c => c.slug === activeCategory);
        if (cat) query = query.eq('category_id', cat.id);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    enabled: !!categories,
  });

  return (
    <Layout>
      <div className="pt-20 md:pt-28 pb-12 md:pb-20">
        <SectionHeading
          label="Our Offerings"
          title="All Services"
          subtitle="Explore our complete range of premium grooming services."
        />

        {/* Category Filter */}
        <div className="px-6 mb-8 md:mb-12">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide max-w-5xl mx-auto pb-2">
            <button
              onClick={() => setSearchParams({})}
              className="font-body text-[10px] uppercase tracking-[3px] px-4 py-2 rounded-full whitespace-nowrap transition-all min-h-[44px]"
              style={{
                backgroundColor: activeCategory === 'all' ? 'var(--clay)' : 'var(--bg-card)',
                color: activeCategory === 'all' ? 'var(--text-on-clay)' : 'var(--text-secondary)',
                border: `1px solid ${activeCategory === 'all' ? 'var(--clay)' : 'var(--clay-border)'}`,
                fontWeight: activeCategory === 'all' ? 600 : 500,
              }}
            >
              All
            </button>
            {categories?.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => setSearchParams({ category: cat.slug })}
                className="font-body text-[10px] uppercase tracking-[3px] px-4 py-2 rounded-full whitespace-nowrap transition-all min-h-[44px]"
                style={{
                  backgroundColor: activeCategory === cat.slug ? 'var(--clay)' : 'var(--bg-card)',
                  color: activeCategory === cat.slug ? 'var(--text-on-clay)' : 'var(--text-secondary)',
                  border: `1px solid ${activeCategory === cat.slug ? 'var(--clay)' : 'var(--clay-border)'}`,
                  fontWeight: activeCategory === cat.slug ? 600 : 500,
                }}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Services Grid */}
        <div className="px-6 md:px-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5 max-w-[1200px] mx-auto">
            {services?.map((service, i) => (
              <FadeUp key={service.id} delay={i * 0.04}>
                <ServiceCard
                  name={service.name}
                  price={Number(service.price)}
                  duration={service.duration_minutes}
                  isPopular={service.is_popular ?? false}
                  categorySlug={(service.service_categories as any)?.slug}
                />
              </FadeUp>
            ))}
          </div>
          {services?.length === 0 && (
            <p className="text-center font-body text-[15px] py-16" style={{ color: 'var(--text-muted)' }}>
              No services found in this category.
            </p>
          )}
        </div>
      </div>
      <FooterSection />
    </Layout>
  );
}
