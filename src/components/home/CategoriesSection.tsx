import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import SectionHeading from '../ui/SectionHeading';
import FadeUp from '../ui/FadeUp';

export default function CategoriesSection() {
  const { data: categories } = useQuery({
    queryKey: ['service-categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('service_categories')
        .select('*')
        .order('sort_order');
      if (error) throw error;
      return data;
    },
  });

  return (
    <section className="py-12 md:py-20 px-4 md:px-10">
      <SectionHeading
        label="What We Offer"
        title="Our Services"
        subtitle="From hair transformations to bridal perfection — every service crafted with precision."
      />

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5 max-w-6xl mx-auto">
        {categories?.map((cat, i) => (
          <FadeUp key={cat.id} delay={i * 0.06}>
            <Link to={`/services?category=${cat.slug}`}>
              <motion.div
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.97 }}
                className="rounded-xl p-5 md:p-6 border text-center transition-all duration-300 group min-h-[120px] flex flex-col items-center justify-center"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--gold-border)',
                }}
              >
                <span className="text-3xl md:text-4xl mb-3 block group-hover:animate-[iconBounce_0.6s_ease] group-active:animate-[iconBounce_0.6s_ease]">
                  {cat.icon}
                </span>
                <h3
                  className="font-logo text-[11px] md:text-[12px] uppercase tracking-[2px]"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {cat.name}
                </h3>
                <p
                  className="font-body text-[12px] md:text-[13px] mt-1 line-clamp-2"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {cat.description}
                </p>
              </motion.div>
            </Link>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}
