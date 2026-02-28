import { useParams, Link, Navigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import SlideIn from '@/components/ui/SlideIn';
import FadeUp from '@/components/ui/FadeUp';
import FooterSection from '@/components/home/FooterSection';

import womenHairImg from '@/assets/sub-women-hair.png';
import womenSkinImg from '@/assets/sub-women-skin.png';
import womenNailsImg from '@/assets/sub-women-nails.png';
import womenMakeupImg from '@/assets/sub-women-makeup.png';

import menHairImg from '@/assets/sub-men-hair.png';
import menBeardImg from '@/assets/sub-men-beard.png';
import menFacialImg from '@/assets/sub-men-facial.png';
import menGroomingImg from '@/assets/sub-men-grooming.png';

interface SubCategory {
  name: string;
  slug: string;
  image: string;
}

const categoryData: Record<string, { title: string; subs: SubCategory[] }> = {
  women: {
    title: 'Women Services',
    subs: [
      { name: 'Hair', slug: 'hair', image: womenHairImg },
      { name: 'Skin', slug: 'skin', image: womenSkinImg },
      { name: 'Nails', slug: 'nails', image: womenNailsImg },
      { name: 'Makeup', slug: 'makeup', image: womenMakeupImg },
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

        {/* 2x2 Grid */}
        <div className="px-6 md:px-20 max-w-[1100px] mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8">
            {data.subs.map((sub, i) => (
              <SlideIn key={sub.slug} direction={i % 2 === 0 ? 'left' : 'right'} delay={i * 0.08}>
                <Link
                  to={`/services/${category}/${sub.slug}`}
                  className="group block relative overflow-hidden"
                  style={{ borderRadius: 32 }}
                >
                  <div className="category-image-box" style={{ height: 400 }}>
                    <img
                      src={sub.image}
                      alt={sub.name}
                      loading="lazy"
                      className="category-image"
                    />
                  </div>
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
