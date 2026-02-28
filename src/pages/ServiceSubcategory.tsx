import { useParams, Navigate, Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import FadeUp from '@/components/ui/FadeUp';
import FooterSection from '@/components/home/FooterSection';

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
        { name: 'Signature Haircut', description: 'A precision cut tailored to your face shape and lifestyle, finished with a luxe blow dry.', price: 1500, duration: 45, image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=90' },
        { name: 'Luxe Blow Dry', description: 'A volumizing, salon-perfect blow dry using premium heat protectants and finishing serums.', price: 800, duration: 30, image: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=800&q=90' },
      ],
    },
    nails: {
      title: 'Women — Nails',
      services: [
        { name: 'Classic Manicure', description: 'Nail shaping, cuticle care, hand massage, and a flawless polish application.', price: 700, duration: 35, image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=800&q=90' },
        { name: 'Gel Extension', description: 'Long-lasting gel extensions with custom shape and color, finished with a high-gloss topcoat.', price: 1800, duration: 60, image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=800&q=90' },
      ],
    },
    spa: {
      title: 'Women — Spa',
      services: [
        { name: 'Hydrafacial Glow', description: 'Deep cleansing, extraction, and hydration using advanced vortex technology for radiant skin.', price: 2500, duration: 60, image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=90' },
        { name: 'Hair Spa Ritual', description: 'A deep conditioning treatment with scalp massage to restore moisture and shine.', price: 1200, duration: 45, image: 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=800&q=90' },
      ],
    },
    makeup: {
      title: 'Women — Makeup',
      services: [
        { name: 'HD Makeup', description: 'High-definition makeup application with premium products for a flawless, camera-ready finish.', price: 3500, duration: 60, image: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=800&q=90' },
        { name: 'Party Glam', description: 'Bold evening makeup with contouring, dramatic eyes, and long-lasting setting.', price: 2800, duration: 50, image: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=800&q=90' },
      ],
    },
  },
  men: {
    hair: {
      title: 'Men — Hair',
      services: [
        { name: 'Precision Haircut', description: 'A sharp, tailored cut using premium tools — styled and finished to perfection.', price: 600, duration: 30, image: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=800&q=90' },
        { name: 'Fade & Style', description: 'A modern fade with seamless blending, finished with styling product of your choice.', price: 800, duration: 40, image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=800&q=90' },
      ],
    },
    beard: {
      title: 'Men — Beard',
      services: [
        { name: 'Beard Sculpt', description: 'Precision beard shaping and detailing with hot towel treatment.', price: 500, duration: 25, image: 'https://images.unsplash.com/photo-1621607512214-68297480165e?auto=format&fit=crop&w=800&q=90' },
        { name: 'Hot Towel Shave', description: 'A classic straight-razor shave with warm towels and soothing balm.', price: 700, duration: 35, image: 'https://images.unsplash.com/photo-1585747860019-f4e64e116628?auto=format&fit=crop&w=800&q=90' },
      ],
    },
    facial: {
      title: 'Men — Facial',
      services: [
        { name: "Men's Deep Clean Facial", description: "Deep pore cleansing facial designed for men's skin with charcoal and clay treatment.", price: 1200, duration: 45, image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=90' },
        { name: 'Anti-Aging Facial', description: 'Advanced anti-aging treatment with collagen boosting serums and LED therapy.', price: 1800, duration: 50, image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=90' },
      ],
    },
    grooming: {
      title: 'Men — Grooming',
      services: [
        { name: 'Express Grooming', description: 'Quick trim, beard tidy, and styling — perfect for the busy gentleman.', price: 400, duration: 20, image: 'https://images.unsplash.com/photo-1585747860019-f4e64e116628?auto=format&fit=crop&w=800&q=90' },
        { name: 'Deluxe Grooming', description: 'Full haircut, beard sculpt, and facial in one premium session.', price: 1500, duration: 75, image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=90' },
      ],
    },
  },
  kids: {
    haircut: {
      title: 'Kids — Haircut',
      services: [
        { name: 'Kids Haircut', description: 'A gentle, fun haircut experience in a calm and welcoming environment.', price: 400, duration: 20, image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=90' },
        { name: 'Toddler Trim', description: 'A quick and gentle trim for the littlest ones, with patience and care.', price: 300, duration: 15, image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=90' },
      ],
    },
    styling: {
      title: 'Kids — Styling',
      services: [
        { name: 'Kids Styling', description: 'A fun styling session with safe products — perfect for events and celebrations.', price: 500, duration: 25, image: 'https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&w=800&q=90' },
        { name: 'Party Ready', description: 'Special occasion styling with accessories and finishing touches.', price: 600, duration: 30, image: 'https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&w=800&q=90' },
      ],
    },
    'first-trim': {
      title: 'Kids — First Trim',
      services: [
        { name: 'First Trim Ceremony', description: 'A memorable first haircut experience — gentle, patient, and beautifully documented.', price: 800, duration: 30, image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=90' },
        { name: 'Keepsake First Cut', description: 'First trim with a certificate and lock of hair keepsake in a beautiful envelope.', price: 1000, duration: 35, image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=90' },
      ],
    },
    'fun-styles': {
      title: 'Kids — Fun Styles',
      services: [
        { name: 'Braids & Bows', description: 'Creative braiding with colorful ribbons and bows — a fun treat for little ones.', price: 500, duration: 25, image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=90' },
        { name: 'Color Chalk Fun', description: 'Temporary hair chalk in fun colors — washes out easily, maximum fun guaranteed.', price: 400, duration: 20, image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=90' },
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
        {/* Heading */}
        <div className="text-center px-6 mb-16 md:mb-24">
          <FadeUp>
            <span
              className="font-body uppercase block mb-3"
              style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.22em', color: '#A47148' }}
            >
              {category?.charAt(0).toUpperCase()}{category?.slice(1)}
            </span>
            <h1
              className="font-headline"
              style={{ fontSize: 'clamp(32px, 4.5vw, 48px)', fontWeight: 600, color: '#2F211A', letterSpacing: '0.04em' }}
            >
              {subData.title}
            </h1>
          </FadeUp>
        </div>

        {/* Service blocks */}
        <div className="max-w-[1000px] mx-auto px-6 md:px-20 space-y-20 md:space-y-24">
          {subData.services.map((service, i) => (
            <FadeUp key={service.name} delay={i * 0.1}>
              <div className={`flex flex-col ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} gap-8 md:gap-12 items-center`}>
                {/* Image */}
                <div className="w-full md:w-1/2 overflow-hidden" style={{ borderRadius: 28 }}>
                  <img
                    src={service.image}
                    alt={service.name}
                    loading="lazy"
                    className="w-full h-[280px] md:h-[360px] object-cover transition-transform duration-500 hover:scale-[1.03]"
                  />
                </div>

                {/* Content */}
                <div className="w-full md:w-1/2">
                  <h2
                    className="font-headline mb-3"
                    style={{ fontSize: 28, fontWeight: 600, color: '#2F211A', letterSpacing: '0.04em' }}
                  >
                    {service.name}
                  </h2>
                  <p
                    className="font-body mb-6"
                    style={{ fontSize: 15, fontWeight: 500, color: '#6C5A50', lineHeight: 1.7 }}
                  >
                    {service.description}
                  </p>

                  <div className="flex items-center gap-4 mb-6">
                    <span className="font-headline" style={{ fontSize: 24, fontWeight: 600, color: '#A47148' }}>
                      ₹{service.price.toLocaleString('en-IN')}
                    </span>
                    <span className="font-body" style={{ fontSize: 13, fontWeight: 500, color: '#9B8A7E' }}>
                      {service.duration} min
                    </span>
                  </div>

                  <Link
                    to={`/book?service=${encodeURIComponent(service.name)}`}
                    className="btn-lift inline-flex font-body uppercase rounded-full"
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      letterSpacing: '0.22em',
                      padding: '12px 28px',
                      backgroundColor: '#A47148',
                      color: '#F2E8DC',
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
