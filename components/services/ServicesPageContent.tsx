'use client';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import Layout from '@/components/layout/Layout';
import FooterSection from '@/components/home/FooterSection';
import FadeUp from '@/components/ui/FadeUp';
import SectionHeading from '@/components/ui/SectionHeading';
import Link from 'next/link';
import { Clock } from 'lucide-react';

export default function ServicesPageContent({ categorySlug }: { categorySlug?: string }) {
  const router = useRouter();
  const activeCategory = categorySlug || 'all';

  const { data: categories } = useQuery({
    queryKey: ['service-categories'],
    queryFn: () => fetch('/api/categories').then(r => r.json()),
  });

  const { data: services } = useQuery({
    queryKey: ['services-page', activeCategory],
    queryFn: () => {
      const cat = activeCategory !== 'all' ? categories?.find((c: any) => c.slug === activeCategory) : null;
      return fetch(`/api/services${cat ? `?category=${cat.id}` : ''}`).then(r => r.json());
    },
    enabled: !!categories,
  });

  return (
    <Layout>
      <div className="pt-20 md:pt-28 pb-12 md:pb-20">
        <SectionHeading label="Our Offerings" title="All Services" subtitle="Explore our complete range of premium grooming services." />

        <div className="px-6 mb-8 md:mb-12">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide max-w-5xl mx-auto pb-2">
            <button onClick={() => router.push('/services')} className="font-body text-sm px-5 py-2.5 rounded-full whitespace-nowrap min-h-[44px] transition-all" style={{ backgroundColor: activeCategory === 'all' ? 'var(--clay)' : 'var(--bg-surface)', color: activeCategory === 'all' ? 'var(--text-on-clay)' : 'var(--text-secondary)', border: `1px solid ${activeCategory === 'all' ? 'var(--clay)' : 'var(--border-default)'}` }}>
              All
            </button>
            {categories?.map((cat: any) => (
              <button key={cat.id} onClick={() => router.push(`/services/${cat.slug}`)} className="font-body text-sm px-5 py-2.5 rounded-full whitespace-nowrap min-h-[44px] transition-all" style={{ backgroundColor: activeCategory === cat.slug ? 'var(--clay)' : 'var(--bg-surface)', color: activeCategory === cat.slug ? 'var(--text-on-clay)' : 'var(--text-secondary)', border: `1px solid ${activeCategory === cat.slug ? 'var(--clay)' : 'var(--border-default)'}` }}>
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div className="px-6 max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {services?.map((s: any, i: number) => (
            <FadeUp key={s.id} delay={i * 0.05}>
              <div className="rounded-2xl p-5 border transition-all hover:-translate-y-1" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)' }}>
                {s.imageUrl && <img src={s.imageUrl} alt={s.name} className="w-full h-36 object-cover rounded-xl mb-4" />}
                <h3 className="font-display text-lg mb-1" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{s.name}</h3>
                {s.description && <p className="font-body text-xs mb-3 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>{s.description}</p>}
                <div className="flex items-center justify-between">
                  <span className="font-body text-xs flex items-center gap-1" style={{ color: 'var(--text-muted)' }}><Clock size={11} /> {s.durationMinutes} min</span>
                  <div className="flex items-center gap-3">
                    <span className="font-display text-lg" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>₹{Number(s.price).toLocaleString('en-IN')}</span>
                    <Link href={`/book?service=${encodeURIComponent(s.name)}`} className="font-body text-xs px-4 py-2 rounded-full min-h-[36px] flex items-center" style={{ backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)', fontWeight: 500 }}>
                      Book
                    </Link>
                  </div>
                </div>
              </div>
            </FadeUp>
          ))}
          {services?.length === 0 && <p className="col-span-3 text-center font-body text-sm py-12" style={{ color: 'var(--text-muted)' }}>No services found.</p>}
        </div>
      </div>
      <FooterSection />
    </Layout>
  );
}
