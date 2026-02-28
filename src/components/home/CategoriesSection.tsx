import { Link } from 'react-router-dom';
import SectionHeading from '../ui/SectionHeading';
import SlideIn from '../ui/SlideIn';
import womenImg from '@/assets/category-women.png';
import menImg from '@/assets/category-men.png';
import kidsImg from '@/assets/category-kids.png';

export default function CategoriesSection() {
  return (
    <section id="main-categories" style={{ background: 'var(--bg-section)', paddingTop: 100, paddingBottom: 100 }} className="px-6 md:px-20">
      <SectionHeading
        label="What We Offer"
        title="Our Services"
        subtitle="Curated grooming experiences for every need — crafted with precision."
      />

      <div className="max-w-[1100px] mx-auto space-y-24 md:space-y-32">
        {/* WOMEN — Image Left, Text Right */}
        <div className="flex flex-col md:flex-row gap-10 md:gap-16 items-center">
          <SlideIn direction="left" className="w-full md:w-1/2">
            <div className="relative">
              <div
                className="absolute -bottom-4 w-[92%] h-[92%]"
                style={{ backgroundColor: 'var(--bg-soft-card)', borderRadius: 32, zIndex: 0, right: -12 }}
              />
              <div className="category-image-box relative" style={{ zIndex: 1 }}>
                <img src={womenImg} alt="Women services" className="category-image" />
              </div>
            </div>
          </SlideIn>
          <SlideIn direction="right" delay={0.1} className="w-full md:w-1/2">
            <span className="font-body uppercase block mb-3" style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.3em', color: 'var(--clay)' }}>01</span>
            <h2 className="font-headline mb-4" style={{ fontSize: 'clamp(36px, 4vw, 48px)', fontWeight: 500, color: 'var(--ink-dark)', letterSpacing: '0.04em' }}>WOMEN</h2>
            <p className="font-body mb-8" style={{ fontSize: 15, fontWeight: 400, color: 'var(--text-secondary)', lineHeight: 1.7 }}>Refined beauty rituals for the modern woman.</p>
            <Link to="/services/women" className="btn-lift inline-flex font-body uppercase rounded-full" style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.22em', padding: '14px 30px', backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)' }}>Explore Services</Link>
          </SlideIn>
        </div>

        {/* MEN — Image Right, Text Left */}
        <div className="flex flex-col md:flex-row-reverse gap-10 md:gap-16 items-center">
          <SlideIn direction="right" className="w-full md:w-1/2">
            <div className="relative">
              <div
                className="absolute -bottom-4 w-[92%] h-[92%]"
                style={{ backgroundColor: 'var(--bg-soft-card)', borderRadius: 32, zIndex: 0, left: -12 }}
              />
              <div className="category-image-box relative" style={{ zIndex: 1 }}>
                <img src={menImg} alt="Men services" className="category-image" />
              </div>
            </div>
          </SlideIn>
          <SlideIn direction="left" delay={0.1} className="w-full md:w-1/2">
            <span className="font-body uppercase block mb-3" style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.3em', color: 'var(--clay)' }}>02</span>
            <h2 className="font-headline mb-4" style={{ fontSize: 'clamp(36px, 4vw, 48px)', fontWeight: 500, color: 'var(--ink-dark)', letterSpacing: '0.04em' }}>MEN</h2>
            <p className="font-body mb-8" style={{ fontSize: 15, fontWeight: 400, color: 'var(--text-secondary)', lineHeight: 1.7 }}>Precision grooming crafted for gentlemen.</p>
            <Link to="/services/men" className="btn-lift inline-flex font-body uppercase rounded-full" style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.22em', padding: '14px 30px', backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)' }}>Explore Services</Link>
          </SlideIn>
        </div>

        {/* KIDS — Image Left, Text Right */}
        <div className="flex flex-col md:flex-row gap-10 md:gap-16 items-center">
          <SlideIn direction="left" className="w-full md:w-1/2">
            <div className="relative">
              <div
                className="absolute -bottom-4 w-[92%] h-[92%]"
                style={{ backgroundColor: 'var(--bg-soft-card)', borderRadius: 32, zIndex: 0, right: -12 }}
              />
              <div className="category-image-box relative" style={{ zIndex: 1 }}>
                <img src={kidsImg} alt="Kids services" className="category-image" />
              </div>
            </div>
          </SlideIn>
          <SlideIn direction="right" delay={0.1} className="w-full md:w-1/2">
            <span className="font-body uppercase block mb-3" style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.3em', color: 'var(--clay)' }}>03</span>
            <h2 className="font-headline mb-4" style={{ fontSize: 'clamp(36px, 4vw, 48px)', fontWeight: 500, color: 'var(--ink-dark)', letterSpacing: '0.04em' }}>KIDS</h2>
            <p className="font-body mb-8" style={{ fontSize: 15, fontWeight: 400, color: 'var(--text-secondary)', lineHeight: 1.7 }}>Gentle care for little ones in a calm setting.</p>
            <Link to="/services/kids" className="btn-lift inline-flex font-body uppercase rounded-full" style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.22em', padding: '14px 30px', backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)' }}>Explore Services</Link>
          </SlideIn>
        </div>
      </div>
    </section>
  );
}
