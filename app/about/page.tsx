import Layout from '@/components/layout/Layout';
import FooterSection from '@/components/home/FooterSection';
import SectionHeading from '@/components/ui/SectionHeading';
import Link from 'next/link';

const values = [
  { title: 'Craftsmanship', body: 'Every service is performed with meticulous attention to detail and technique.' },
  { title: 'Inclusivity', body: 'A sanctuary where everyone feels seen, celebrated, and cared for.' },
  { title: 'Sustainability', body: 'Ethical products and eco-conscious practices are at the core of everything we do.' },
  { title: 'Innovation', body: 'Continually evolving with the latest techniques, trends, and technology.' },
];

export default function AboutPage() {
  return (
    <Layout>
      <div className="pt-20 md:pt-28 pb-12 md:pb-20">
        <SectionHeading label="Our Story" title="About LUMIÈRE" subtitle="Crafting beauty stories since 2008." />

        <div className="max-w-3xl mx-auto px-6 space-y-6 mb-16">
          <p className="font-body text-[15px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            LUMIÈRE ATELIER was born from a simple belief: that beauty is a deeply personal experience. Founded in the heart of Mumbai in 2008, we have spent over fifteen years perfecting the art of transformation — one client at a time.
          </p>
          <p className="font-body text-[15px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Our team of master stylists, skin specialists, and wellness therapists share a common passion: helping you look and feel your absolute best. We combine time-honoured techniques with cutting-edge innovations to deliver results that exceed expectations.
          </p>
        </div>

        <div className="max-w-5xl mx-auto px-6 mb-16">
          <SectionHeading label="What We Stand For" title="Our Values" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-8">
            {values.map(v => (
              <div key={v.title} className="p-6 rounded-2xl border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)' }}>
                <h3 className="font-display text-lg mb-2" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{v.title}</h3>
                <p className="font-body text-sm" style={{ color: 'var(--text-secondary)' }}>{v.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center px-6">
          <Link href="/book" className="font-body text-sm px-8 py-4 rounded-full inline-block min-h-[52px] leading-none flex-none" style={{ backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)', fontWeight: 500 }}>
            Book an Appointment →
          </Link>
        </div>
      </div>
      <FooterSection />
    </Layout>
  );
}
