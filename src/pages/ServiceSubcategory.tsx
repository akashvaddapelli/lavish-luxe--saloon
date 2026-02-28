import { useParams, Navigate, Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import FadeUp from '@/components/ui/FadeUp';
import FooterSection from '@/components/home/FooterSection';
import ServiceBreadcrumb from '@/components/ui/ServiceBreadcrumb';

import womenHaircutImg from '@/assets/service-women-haircut.png';
import womenHairspaImg from '@/assets/service-women-hairspa.jpg';
import womenGoldfacialImg from '@/assets/service-women-goldfacial.png';
import womenManicureImg from '@/assets/service-women-manicure.png';
import womenGelextImg from '@/assets/service-women-gelext.png';
import womenHdmakeupImg from '@/assets/service-women-hdmakeup.png';
import womenPartyglamImg from '@/assets/service-women-partyglam.png';

interface ServiceItem {
  name: string;
  description: string;
  price: number;
  duration: number;
  image: string;
}

const subcategoryData: Record<string, Record<string, { title: string; services: ServiceItem[] }>> = {
  women: {
    hair: {
      title: 'Women — Hair',
      services: [
        { name: 'Classic Haircut', description: 'A precision cut tailored to your face shape and lifestyle, finished with a luxe blow dry.', price: 799, duration: 45, image: womenHaircutImg },
        { name: 'Premium Hair Spa', description: 'A deep conditioning treatment with scalp massage to restore moisture, shine, and vitality.', price: 1499, duration: 60, image: womenHairspaImg },
      ],
    },
    skin: {
      title: 'Women — Skin',
      services: [
        { name: 'Hydrafacial Glow', description: 'Deep cleansing, extraction, and hydration using advanced vortex technology for radiant skin.', price: 2499, duration: 60, image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=90' },
        { name: 'Gold Facial', description: 'Luxurious gold-infused facial that brightens, tightens, and rejuvenates your skin.', price: 1999, duration: 50, image: womenGoldfacialImg },
      ],
    },
    nails: {
      title: 'Women — Nails',
      services: [
        { name: 'Classic Manicure', description: 'Nail shaping, cuticle care, hand massage, and a flawless polish application.', price: 699, duration: 35, image: womenManicureImg },
        { name: 'Gel Extension', description: 'Long-lasting gel extensions with custom shape and color, finished with a high-gloss topcoat.', price: 1799, duration: 60, image: womenGelextImg },
      ],
    },
    makeup: {
      title: 'Women — Makeup',
      services: [
        { name: 'HD Makeup', description: 'High-definition makeup application with premium products for a flawless, camera-ready finish.', price: 3499, duration: 60, image: womenHdmakeupImg },
        { name: 'Party Glam', description: 'Bold evening makeup with contouring, dramatic eyes, and long-lasting setting.', price: 2799, duration: 50, image: womenPartyglamImg },
      ],
    },
  },
  men: {
    hair: {
      title: 'Men — Hair',
      services: [
        { name: 'Classic Cut', description: 'A sharp, tailored cut using premium tools — styled and finished to perfection.', price: 499, duration: 30, image: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=800&q=90' },
        { name: 'Fade + Styling', description: 'A modern fade with seamless blending, finished with styling product of your choice.', price: 699, duration: 45, image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=800&q=90' },
      ],
    },
    beard: {
      title: 'Men — Beard',
      services: [
        { name: 'Beard Sculpt', description: 'Precision beard shaping and detailing with hot towel treatment.', price: 499, duration: 25, image: 'https://images.unsplash.com/photo-1621607512214-68297480165e?auto=format&fit=crop&w=800&q=90' },
        { name: 'Hot Towel Shave', description: 'A classic straight-razor shave with warm towels and soothing balm.', price: 699, duration: 35, image: 'https://images.unsplash.com/photo-1585747860019-f4e64e116628?auto=format&fit=crop&w=800&q=90' },
      ],
    },
    facial: {
      title: 'Men — Facial',
      services: [
        { name: 'Deep Clean Facial', description: "Deep pore cleansing facial designed for men's skin with charcoal and clay treatment.", price: 1199, duration: 45, image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=90' },
        { name: 'Anti-Aging Facial', description: 'Advanced anti-aging treatment with collagen boosting serums and LED therapy.', price: 1799, duration: 50, image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=90' },
      ],
    },
    grooming: {
      title: 'Men — Grooming',
      services: [
        { name: 'Express Grooming', description: 'Quick trim, beard tidy, and styling — perfect for the busy gentleman.', price: 399, duration: 20, image: 'https://images.unsplash.com/photo-1585747860019-f4e64e116628?auto=format&fit=crop&w=800&q=90' },
        { name: 'Deluxe Grooming', description: 'Full haircut, beard sculpt, and facial in one premium session.', price: 1499, duration: 75, image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=90' },
      ],
    },
  },
  kids: {
    haircut: {
      title: 'Kids — Haircut',
      services: [
        { name: 'Kids Trim', description: 'A gentle, fun haircut experience in a calm and welcoming environment.', price: 299, duration: 20, image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=90' },
        { name: 'Kids Styling Cut', description: 'A trendy cut with styling — perfect for school or special occasions.', price: 399, duration: 30, image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=90' },
      ],
    },
    styling: {
      title: 'Kids — Styling',
      services: [
        { name: 'Kids Styling', description: 'A fun styling session with safe products — perfect for events and celebrations.', price: 499, duration: 25, image: 'https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&w=800&q=90' },
        { name: 'Party Ready', description: 'Special occasion styling with accessories and finishing touches.', price: 599, duration: 30, image: 'https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&w=800&q=90' },
      ],
    },
  },
};

export default function ServiceSubcategory() {
  const { category, subcategory } = useParams<{ category: string; subcategory: string }>();
  const catData = category ? subcategoryData[category] : null;
  const subData = catData && subcategory ? catData[subcategory] : null;

  if (!subData) return <Navigate to={category ? `/services/${category}` : '/services'} replace />;

  return (
    <Layout>
      <div className="pt-12 pb-20 md:pb-28">
        {/* Breadcrumb */}
        <div className="max-w-[1000px] mx-auto px-6 md:px-20 mt-2">
          <ServiceBreadcrumb
            backLabel={`Back to ${subcategory ? subcategory.charAt(0).toUpperCase() + subcategory.slice(1) : 'Services'}`}
            backTo={category ? `/services/${category}` : '/services'}
            items={[
              { label: 'Home', to: '/' },
              { label: 'Services', to: '/services' },
              { label: category ? category.charAt(0).toUpperCase() + category.slice(1) : '', to: `/services/${category}` },
              { label: subcategory ? subcategory.charAt(0).toUpperCase() + subcategory.slice(1) : '' },
            ]}
          />
        </div>

        {/* Heading */}
        <div className="text-center px-6 mb-16 md:mb-24">
          <FadeUp>
            <span
              className="font-body uppercase block mb-3"
              style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.22em', color: 'var(--clay)' }}
            >
              {category?.charAt(0).toUpperCase()}{category?.slice(1)}
            </span>
            <h1
              className="font-headline"
              style={{ fontSize: 'clamp(32px, 4.5vw, 48px)', fontWeight: 600, color: 'var(--ink-dark)', letterSpacing: '0.04em' }}
            >
              {subData.title}
            </h1>
          </FadeUp>
        </div>

        {/* Service blocks — always image left 40%, content right 60% */}
        <div className="max-w-[1000px] mx-auto px-6 md:px-20 space-y-12 md:space-y-16">
          {subData.services.map((service, i) => (
            <FadeUp key={service.name} delay={i * 0.1}>
              <div
                className="flex flex-col md:flex-row gap-0 overflow-hidden"
                style={{
                  borderRadius: 24,
                  background: 'var(--bg-card)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                {/* Image — 40% */}
                <div className="w-full md:w-[40%] flex-shrink-0">
                  <img
                    src={service.image}
                    alt={service.name}
                    loading="lazy"
                    className="w-full h-[260px] md:h-full object-cover"
                  />
                </div>

                {/* Content — 60% */}
                <div className="w-full md:w-[60%] p-7 md:p-10 flex flex-col justify-center">
                  <h2
                    className="font-headline mb-3"
                    style={{ fontSize: 26, fontWeight: 600, color: 'var(--ink-dark)', letterSpacing: '0.04em' }}
                  >
                    {service.name}
                  </h2>
                  <p
                    className="font-body mb-6"
                    style={{ fontSize: 15, fontWeight: 400, color: 'var(--text-secondary)', lineHeight: 1.7 }}
                  >
                    {service.description}
                  </p>

                  <div className="flex items-center gap-4 mb-7">
                    <span className="font-headline" style={{ fontSize: 24, fontWeight: 600, color: 'var(--clay)' }}>
                      ₹{service.price.toLocaleString('en-IN')}
                    </span>
                    <span
                      className="font-body px-3 py-1 rounded-full"
                      style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', background: 'var(--bg-input)' }}
                    >
                      {service.duration} min
                    </span>
                  </div>

                  <Link
                    to={`/book?service=${encodeURIComponent(service.name)}`}
                    className="btn-lift inline-flex font-body uppercase rounded-full self-start"
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      letterSpacing: '0.22em',
                      padding: '12px 28px',
                      backgroundColor: 'var(--clay)',
                      color: 'var(--text-on-clay)',
                    }}
                  >
                    Book Now
                  </Link>
                </div>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
      <FooterSection />
    </Layout>
  );
}
