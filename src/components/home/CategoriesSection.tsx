import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SectionHeading from '../ui/SectionHeading';
import FadeUp from '../ui/FadeUp';

const categoryImages: Record<string, string> = {
  women: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1400&q=90',
  men: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1400&q=90',
  kids: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1400&q=90',
};

const subServiceImages: Record<string, string> = {
  'Signature Haircut': 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=200&q=85',
  'Luxe Blow Dry': 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=200&q=85',
  'Hair Spa Ritual': 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=200&q=85',
  'Hydrafacial Glow': 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=200&q=85',
  'Classic Manicure': 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=200&q=85',
  'HD Makeup': 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=200&q=85',
  'Precision Haircut': 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=200&q=85',
  'Fade & Style': 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=200&q=85',
  'Beard Sculpt': 'https://images.unsplash.com/photo-1621607512214-68297480165e?auto=format&fit=crop&w=200&q=85',
  'Hot Towel Shave': 'https://images.unsplash.com/photo-1585747860019-f4e64e116628?auto=format&fit=crop&w=200&q=85',
  "Men's Deep Clean Facial": 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=85',
  'Kids Haircut': 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=200&q=85',
  'First Trim Ceremony': 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=85',
  'Kids Styling': 'https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&w=200&q=85',
};

interface CategoryData {
  number: string;
  title: string;
  tagline: string;
  image: string;
  services: string[];
}

const categories: CategoryData[] = [
  {
    number: '01',
    title: 'WOMEN',
    tagline: 'Refined beauty rituals for the modern woman.',
    image: categoryImages.women,
    services: ['Signature Haircut', 'Luxe Blow Dry', 'Hair Spa Ritual', 'Hydrafacial Glow', 'Classic Manicure', 'HD Makeup'],
  },
  {
    number: '02',
    title: 'MEN',
    tagline: 'Precision grooming crafted for gentlemen.',
    image: categoryImages.men,
    services: ['Precision Haircut', 'Fade & Style', 'Beard Sculpt', 'Hot Towel Shave', "Men's Deep Clean Facial"],
  },
  {
    number: '03',
    title: 'KIDS',
    tagline: 'Gentle care for little ones in a calm setting.',
    image: categoryImages.kids,
    services: ['Kids Haircut', 'First Trim Ceremony', 'Kids Styling'],
  },
];

function ServiceBlock({ cat }: { cat: CategoryData }) {
  const [isOpen, setIsOpen] = useState(false);
  const blockRef = useRef<HTMLDivElement>(null);

  // JS hover fallback for desktop
  useEffect(() => {
    const el = blockRef.current;
    if (!el) return;
    const enter = () => { if (window.innerWidth >= 1024) setIsOpen(true); };
    const leave = () => { if (window.innerWidth >= 1024) setIsOpen(false); };
    el.addEventListener('mouseenter', enter);
    el.addEventListener('mouseleave', leave);
    return () => { el.removeEventListener('mouseenter', enter); el.removeEventListener('mouseleave', leave); };
  }, []);

  return (
    <div ref={blockRef} className={`service-block ${isOpen ? 'open' : ''}`}>
      <div className="relative overflow-hidden group cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
        {/* Clay offset */}
        <div
          className="absolute -right-3 -bottom-3 w-[92%] h-[95%]"
          style={{ backgroundColor: 'var(--bg-soft-card)', borderRadius: '32px', zIndex: 0 }}
        />
        <div className="relative overflow-hidden" style={{ borderRadius: '32px', zIndex: 1 }}>
          <img
            src={cat.image}
            alt={cat.title}
            loading="lazy"
            className="w-full h-[340px] md:h-[400px] object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            style={{ filter: 'saturate(0.92)' }}
          />
          <div
            className="absolute inset-0 flex flex-col justify-end p-6 md:p-8"
            style={{
              background: 'linear-gradient(to top, rgba(47,33,26,0.7) 0%, rgba(47,33,26,0.15) 55%, transparent 100%)',
              borderRadius: '32px',
            }}
          >
            <span className="font-body text-[11px] tracking-[3px] uppercase mb-1" style={{ color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}>
              {cat.number}
            </span>
            <h3 className="font-headline text-[28px] md:text-[34px]" style={{ color: '#FFFFFF', fontWeight: 600, letterSpacing: '0.04em' }}>
              {cat.title}
            </h3>
            <p className="font-display italic text-[14px] mt-1" style={{ color: 'rgba(255,255,255,0.75)', fontWeight: 400 }}>
              {cat.tagline}
            </p>
          </div>
        </div>
      </div>

      {/* Sub-services panel */}
      <div className="sub-panel mt-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {cat.services.map((svc) => (
            <Link
              key={svc}
              to={`/book?service=${encodeURIComponent(svc)}`}
              className="flex items-center gap-3 p-3 rounded-2xl transition-all duration-300 hover:shadow-md group/svc"
              style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}
            >
              <div className="w-[52px] h-[52px] rounded-full overflow-hidden flex-shrink-0 transition-transform duration-300 group-hover/svc:scale-[1.08]"
                style={{ border: '2px solid var(--bg-soft-card)' }}>
                <img
                  src={subServiceImages[svc] || categoryImages.women}
                  alt={svc}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <span className="font-body text-[12px] md:text-[13px] leading-tight" style={{ color: 'var(--ink-dark)', fontWeight: 500 }}>
                {svc}
              </span>
            </Link>
          ))}
        </div>
        {/* Mobile tap indicator */}
        <p className="text-center mt-3 lg:hidden font-body text-[10px] tracking-[2px] uppercase" style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
          Tap image to toggle
        </p>
      </div>
    </div>
  );
}

export default function CategoriesSection() {
  return (
    <section className="py-20 md:py-28 px-6 md:px-20" style={{ background: 'var(--bg-section)' }}>
      <SectionHeading label="What We Offer" title="Our Services" subtitle="Curated grooming experiences for every need — crafted with precision." />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10 max-w-[1200px] mx-auto">
        {categories.map((cat) => (
          <FadeUp key={cat.number} delay={Number(cat.number) * 0.08}>
            <ServiceBlock cat={cat} />
          </FadeUp>
        ))}
      </div>
    </section>
  );
}
