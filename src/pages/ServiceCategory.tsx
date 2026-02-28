import { useParams, Link, Navigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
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
      { name: 'Nails', slug: 'nails', image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=800&q=90' },
      { name: 'Spa', slug: 'spa', image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=90' },
      { name: 'Makeup', slug: 'makeup', image: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=800&q=90' },
    ],
  },
  men: {
    title: 'Men Services',
    subs: [
      { name: 'Hair', slug: 'hair', image: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=800&q=90' },
      { name: 'Beard', slug: 'beard', image: 'https://images.unsplash.com/photo-1621607512214-68297480165e?auto=format&fit=crop&w=800&q=90' },
      { name: 'Facial', slug: 'facial', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=90' },
      { name: 'Grooming', slug: 'grooming', image: 'https://images.unsplash.com/photo-1585747860019-f4e64e116628?auto=format&fit=crop&w=800&q=90' },
    ],
  },
  kids: {
    title: 'Kids Services',
    subs: [
      { name: 'Haircut', slug: 'haircut', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=90' },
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
              style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.22em', color: '#A47148' }}
            >
              Explore
            </span>
            <h1
              className="font-headline"
              style={{ fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 600, color: '#2F211A', letterSpacing: '0.04em' }}
            >
              {data.title}
            </h1>
          </FadeUp>
        </div>

        {/* 2x2 Grid */}
        <div className="px-6 md:px-20 max-w-[1000px] mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8">
            {data.subs.map((sub, i) => (
              <FadeUp key={sub.slug} delay={i * 0.08}>
                <Link
                  to={`/services/${category}/${sub.slug}`}
                  className="group block relative overflow-hidden"
                  style={{ borderRadius: 28 }}
                >
                  <img
                    src={sub.image}
                    alt={sub.name}
                    loading="lazy"
                    className="w-full h-[300px] md:h-[360px] object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div
                    className="absolute inset-0 flex flex-col justify-end p-6 md:p-8"
                    style={{
                      background: 'linear-gradient(to top, rgba(47,33,26,0.6) 0%, transparent 55%)',
                      borderRadius: 28,
                    }}
                  >
                    <h3
                      className="font-headline"
                      style={{ fontSize: 28, fontWeight: 600, color: '#FFFFFF', letterSpacing: '0.04em' }}
                    >
                      {sub.name}
                    </h3>
                  </div>
                </Link>
              </FadeUp>
            ))}
          </div>
        </div>
      </div>
      <FooterSection />
    </Layout>
  );
}
