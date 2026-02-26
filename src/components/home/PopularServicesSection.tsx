import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import SectionHeading from '../ui/SectionHeading';
import ServiceCard from '../ui/ServiceCard';
import FadeUp from '../ui/FadeUp';

export default function PopularServicesSection() {
  const { data: services } = useQuery({
    queryKey: ['popular-services'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('services')
        .select('*, service_categories(slug, icon)')
        .eq('is_popular', true)
        .order('sort_order')
        .limit(8);
      if (error) throw error;
      return data;
    },
  });

  return (
    <section className="py-12 md:py-20 px-4 md:px-10" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      <SectionHeading
        label="Most Loved"
        title="Popular Services"
        subtitle="Our clients' favorites — tried, tested, and absolutely loved."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 max-w-7xl mx-auto">
        {services?.map((service, i) => (
          <FadeUp key={service.id} delay={i * 0.06}>
            <ServiceCard
              name={service.name}
              price={Number(service.price)}
              duration={service.duration_minutes}
              isPopular={service.is_popular ?? false}
              icon={(service.service_categories as any)?.icon}
              categorySlug={(service.service_categories as any)?.slug}
            />
          </FadeUp>
        ))}
      </div>
    </section>
  );
}
