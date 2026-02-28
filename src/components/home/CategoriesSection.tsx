import { Link } from 'react-router-dom';
import SectionHeading from '../ui/SectionHeading';
import SlideIn from '../ui/SlideIn';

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
    image: 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=1400&q=90',
    href: '/services/kids',
  },
];

export default function CategoriesSection() {
  return (
    <section id="main-categories" style={{ background: 'var(--bg-section)', paddingTop: 100, paddingBottom: 100 }} className="px-6 md:px-20">
      <SectionHeading
        label="What We Offer"
        title="Our Services"
        subtitle="Curated grooming experiences for every need — crafted with precision."
      />

      <div className="max-w-[1100px] mx-auto space-y-24 md:space-y-32">
        {categories.map((cat, i) => {
          const reversed = i % 2 !== 0;

          return (
            <div
              key={cat.number}
              className={`flex flex-col ${reversed ? 'md:flex-row-reverse' : 'md:flex-row'} gap-10 md:gap-16 items-center`}
            >
              {/* Image */}
              <SlideIn direction={reversed ? 'right' : 'left'} className="w-full md:w-1/2">
                <div className="relative">
                  {/* Clay offset block behind */}
                  <div
                    className="absolute -bottom-4 w-[92%] h-[92%]"
                    style={{
                      backgroundColor: 'var(--bg-soft-card)',
                      borderRadius: 32,
                      zIndex: 0,
                      ...(reversed ? { left: -12 } : { right: -12 }),
                    }}
                  />
                  <div className="relative overflow-hidden" style={{ borderRadius: 32, zIndex: 1 }}>
                    <img
                      src={cat.image}
                      alt={cat.title}
                      loading="lazy"
                      className="w-full object-cover"
                      style={{
                        height: 520,
                        transition: 'transform 0.7s cubic-bezier(0.22,1,0.36,1)',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.04)')}
                      onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                    />
                  </div>
                </div>
              </SlideIn>

              {/* Text */}
              <SlideIn direction={reversed ? 'left' : 'right'} delay={0.1} className="w-full md:w-1/2">
                <span
                  className="font-body uppercase block mb-3"
                  style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.3em', color: 'var(--clay)' }}
                >
                  {cat.number}
                </span>
                <h2
                  className="font-headline mb-4"
                  style={{ fontSize: 'clamp(36px, 4vw, 48px)', fontWeight: 500, color: 'var(--ink-dark)', letterSpacing: '0.04em' }}
                >
                  {cat.title}
                </h2>
                <p
                  className="font-body mb-8"
                  style={{ fontSize: 15, fontWeight: 400, color: 'var(--text-secondary)', lineHeight: 1.7 }}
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
                    padding: '14px 30px',
                    backgroundColor: 'var(--clay)',
                    color: 'var(--text-on-clay)',
                  }}
                >
                  Explore Services
                </Link>
              </SlideIn>
            </div>
          );
        })}
      </div>
    </section>
  );
}
