import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/layout/Layout';
import SectionHeading from '@/components/ui/SectionHeading';
import FadeUp from '@/components/ui/FadeUp';
import { Link } from 'react-router-dom';
import { Clock, Sparkles } from 'lucide-react';

export default function SpaPage() {
  const { data: spaCategory } = useQuery({
    queryKey: ['spa-category'],
    queryFn: async () => {
      const { data } = await supabase.from('service_categories').select('*').ilike('name', '%spa%').maybeSingle();
      return data;
    },
  });

  const { data: services } = useQuery({
    queryKey: ['spa-services', spaCategory?.id],
    queryFn: async () => {
      if (!spaCategory?.id) return [];
      const { data } = await supabase.from('services').select('*').eq('category_id', spaCategory.id).order('sort_order');
      return data || [];
    },
    enabled: !!spaCategory?.id,
  });

  const packages = [
    { name: 'Relaxation Ritual', duration: '90 min', price: 3500, includes: ['Swedish Massage', 'Aromatherapy', 'Herbal Tea'] },
    { name: 'Royal Rejuvenation', duration: '120 min', price: 5500, includes: ['Deep Tissue Massage', 'Gold Facial', 'Hair Spa', 'Foot Reflexology'] },
    { name: 'Bridal Bliss', duration: '180 min', price: 8000, includes: ['Full Body Polish', 'Aroma Massage', 'Bridal Facial', 'Mani-Pedi', 'Hair Treatment'] },
  ];

  return (
    <Layout>
      <div className="pt-24 md:pt-32 pb-24 md:pb-16 px-4">
        <SectionHeading label="Unwind & Rejuvenate" title="The LUXE Spa" />

        {/* Spa intro */}
        <FadeUp>
          <p className="font-body text-[15px] leading-relaxed text-center max-w-2xl mx-auto mb-12"
            style={{ color: 'var(--text-secondary)' }}>
            Step into a world of tranquillity. Our spa blends ancient Ayurvedic traditions with modern wellness techniques, 
            using premium organic products in serene, candle-lit treatment rooms.
          </p>
        </FadeUp>

        {/* Spa Packages */}
        <div className="max-w-4xl mx-auto mb-16">
          <h3 className="font-display text-[28px] text-center mb-8" style={{ color: 'var(--text-primary)' }}>
            Signature Packages
          </h3>
          <div className="grid md:grid-cols-3 gap-4">
            {packages.map((pkg, i) => (
              <FadeUp key={pkg.name} delay={i * 0.1}>
                <div className="rounded-xl p-6 border h-full flex flex-col"
                  style={{ backgroundColor: 'var(--bg-card)', borderColor: i === 1 ? 'var(--gold)' : 'var(--gold-border)' }}>
                  {i === 1 && (
                    <span className="font-caption text-[9px] uppercase tracking-[1.5px] px-2 py-1 rounded-full self-start mb-3 flex items-center gap-1"
                      style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}>
                      <Sparkles size={10} /> Most Popular
                    </span>
                  )}
                  <h4 className="font-display text-[22px] mb-1" style={{ color: 'var(--text-primary)' }}>{pkg.name}</h4>
                  <span className="font-body text-[13px] flex items-center gap-1 mb-4" style={{ color: 'var(--text-muted)' }}>
                    <Clock size={12} /> {pkg.duration}
                  </span>
                  <ul className="space-y-2 mb-6 flex-1">
                    {pkg.includes.map(item => (
                      <li key={item} className="font-body text-[13px] flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                        <span style={{ color: 'var(--gold)' }}>✦</span> {item}
                      </li>
                    ))}
                  </ul>
                  <div className="flex items-center justify-between mt-auto">
                    <span className="font-display font-semibold text-[24px]" style={{ color: 'var(--gold)' }}>
                      ₹{pkg.price.toLocaleString('en-IN')}
                    </span>
                    <Link to="/book"
                      className="font-logo text-[10px] uppercase tracking-[1.5px] px-4 py-2 rounded-full"
                      style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}>
                      Book
                    </Link>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>

        {/* Individual Services */}
        {services && services.length > 0 && (
          <div className="max-w-3xl mx-auto">
            <h3 className="font-display text-[28px] text-center mb-8" style={{ color: 'var(--text-primary)' }}>
              À La Carte Treatments
            </h3>
            <div className="space-y-2">
              {services.map(service => (
                <FadeUp key={service.id}>
                  <Link to={`/book?service=${service.slug}`}
                    className="flex justify-between items-center p-4 rounded-xl border transition-all hover:border-[var(--gold-border-strong)]"
                    style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
                    <div>
                      <span className="font-display text-[18px] block" style={{ color: 'var(--text-primary)' }}>{service.name}</span>
                      <span className="font-body text-[13px] flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                        <Clock size={12} /> {service.duration_minutes} min
                        {service.description && <span>· {service.description}</span>}
                      </span>
                    </div>
                    <span className="font-display font-semibold text-[20px]" style={{ color: 'var(--gold)' }}>
                      ₹{Number(service.price).toLocaleString('en-IN')}
                    </span>
                  </Link>
                </FadeUp>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
