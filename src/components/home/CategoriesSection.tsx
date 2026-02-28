import { Link } from 'react-router-dom';
import SectionHeading from '../ui/SectionHeading';
import FadeUp from '../ui/FadeUp';

const categories = [
  {
    number: '01',
    title: 'WOMEN',
    tagline: 'Refined beauty rituals for the modern woman.',
    image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1400&q=90',
    href: '/services/women',
  },
  {
    number: '02',
    title: 'MEN',
    tagline: 'Precision grooming crafted for gentlemen.',
    image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1400&q=90',
    href: '/services/men',
  },
  {
    number: '03',
    title: 'KIDS',
    tagline: 'Gentle care for little ones in a calm setting.',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1400&q=90',
    href: '/services/kids',
  },
];

export default function CategoriesSection() {
  return (
    <section className="px-6 md:px-20" style={{ background: '#E8D9C8', paddingTop: 100, paddingBottom: 100 }}>
      <SectionHeading label="What We Offer" title="Our Services" subtitle="Curated grooming experiences for every need — crafted with precision." />
      <div className="max-w-[1100px] mx-auto space-y-16 md:space-y-20">
        {categories.map((cat, i) => (
          <FadeUp key={cat.number} delay={i * 0.1}>
            <div className={`flex flex-col ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} gap-8 md:gap-14 items-center`}>
              {/* Image */}
              <div
                className="w-full md:w-1/2 overflow-hidden relative"
                style={{ borderRadius: 28 }}
              >
                {/* Clay offset behind */}
                <div
                  className="absolute -right-3 -bottom-3 w-[95%] h-[95%]"
                  style={{ backgroundColor: '#EFE3D6', borderRadius: 28, zIndex: 0 }}
                />
                <img
                  src={cat.image}
                  alt={cat.title}
                  loading="lazy"
                  className="relative w-full h-[320px] md:h-[400px] object-cover transition-transform duration-500 hover:scale-[1.03]"
                  style={{ borderRadius: 28, zIndex: 1 }}
                />
              </div>

              {/* Text */}
              <div className="w-full md:w-1/2">
                <span
                  className="font-body uppercase block mb-2"
                  style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.22em', color: '#A47148' }}
                >
                  {cat.number}
                </span>
                <h3
                  className="font-headline mb-3"
                  style={{ fontSize: 'clamp(32px, 4vw, 44px)', fontWeight: 600, color: '#2F211A', letterSpacing: '0.04em' }}
                >
                  {cat.title}
                </h3>
                <p
                  className="font-display italic mb-6"
                  style={{ fontSize: 16, fontWeight: 400, color: '#6C5A50', lineHeight: 1.6 }}
                >
                  {cat.tagline}
                </p>
                <Link
                  to={cat.href}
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
                  Explore Services
                </Link>
              </div>
            </div>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}
