import { useParams, Link, Navigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import SlideIn from '@/components/ui/SlideIn';
import FadeUp from '@/components/ui/FadeUp';
import FooterSection from '@/components/home/FooterSection';

interface SubCategory {
  name: string;
  slug: string;
  image: string;
}

const categoryData: Record<string, { title: string; subs: SubCategory[] }> = {
  women: {
    title: 'Women Services',
    subs: [
      { name: 'Hair', slug: 'hair', image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=90' },
      { name: 'Skin', slug: 'skin', image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=90' },
      { name: 'Nails', slug: 'nails', image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=800&q=90' },
      { name: 'Makeup', slug: 'makeup', image: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=800&q=90' },
    ],
  },
  men: {
    title: 'Men Services',
    subs: [
      { name: 'Hair', slug: 'hair', image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=90' },
      { name: 'Beard', slug: 'beard', image: 'https://images.unsplash.com/photo-1621607512214-68297480165e?auto=format&fit=crop&w=800&q=90' },
      { name: 'Facial', slug: 'facial', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=90' },
      { name: 'Grooming', slug: 'grooming', image: 'https://images.unsplash.com/photo-1585747860019-f4e64e116628?auto=format&fit=crop&w=800&q=90' },
    ],
  },
  kids: {
    title: 'Kids Services',
    subs: [
      { name: 'Haircut', slug: 'haircut', image: 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=800&q=90' },
      { name: 'Styling', slug: 'styling', image: 'https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&w=800&q=90' },
      { name: 'First Trim', slug: 'first-trim', image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=90' },
      { name: 'Fun Styles', slug: 'fun-styles', image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=90' },
    ],
  },
};

export default function ServiceCategory() {
  const { category } = useParams<{ category: string }>();
  const data = category ? categoryData[category] : null;

  if (!data) return <Navigate to="/services" replace />;

  return (
    <Layout>
      <div className="pt-12 pb-20 md:pb-28">
        {/* Hero heading */}
        <div className="text-center px-6 mb-14 md:mb-20">
          <FadeUp>
            <span
              className="font-body uppercase block mb-3"
              style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.3em', color: 'var(--clay)' }}
            >
              Explore
            </span>
            <h1
              className="font-headline"
              style={{ fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 500, color: 'var(--ink-dark)', letterSpacing: '0.04em' }}
            >
              {data.title}
            </h1>
          </FadeUp>
        </div>

        {/* 2x2 Grid — large rectangular cards with text overlay */}
        <div className="px-6 md:px-20 max-w-[1100px] mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8">
            {data.subs.map((sub, i) => (
              <SlideIn key={sub.slug} direction={i % 2 === 0 ? 'left' : 'right'} delay={i * 0.08}>
                <Link
                  to={`/services/${category}/${sub.slug}`}
                  className="group block relative overflow-hidden"
                  style={{ borderRadius: 32 }}
                >
                  <img
                    src={sub.image}
                    alt={sub.name}
                    loading="lazy"
                    className="w-full object-cover"
                    style={{
                      height: 400,
                      transition: 'transform 0.7s cubic-bezier(0.22,1,0.36,1)',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.04)')}
                    onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                  />
                  <div
                    className="absolute inset-0 flex flex-col justify-end p-8"
                    style={{
                      background: 'linear-gradient(to top, rgba(47,33,26,0.55) 0%, transparent 50%)',
                      borderRadius: 32,
                    }}
                  >
                    <h3
                      className="font-headline"
                      style={{ fontSize: 30, fontWeight: 500, color: '#FFFFFF', letterSpacing: '0.04em' }}
                    >
                      {sub.name}
                    </h3>
                  </div>
                </Link>
              </SlideIn>
            ))}
          </div>
        </div>
      </div>
      <FooterSection />
    </Layout>
  );
}
