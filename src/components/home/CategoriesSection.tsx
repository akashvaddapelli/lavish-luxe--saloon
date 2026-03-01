import { Link } from 'react-router-dom';
import SectionHeading from '../ui/SectionHeading';
import SlideIn from '../ui/SlideIn';
import womenImg from '@/assets/category-women.png';
import menImg from '@/assets/category-men.png';
import kidsImg from '@/assets/category-kids.png';

function CategoryBlock({
  title,
  description,
  href,
  image,
  alt,
  reverse,
}: {
  title: string;
  description: string;
  href: string;
  image: string;
  alt: string;
  reverse?: boolean;
}) {
  const imgDirection = reverse ? 'right' : 'left';
  const textDirection = reverse ? 'left' : 'right';
  const shadowSide = reverse ? { left: -12 } : { right: -12 };

  return (
    <div className={`flex flex-col ${reverse ? 'md:flex-row-reverse' : 'md:flex-row'} gap-10 md:gap-16 items-center`}>
      <SlideIn direction={imgDirection} className="w-full md:w-1/2">
        <div className="relative category-card-wrapper">
          <div
            className="absolute -bottom-4 w-[92%] h-[92%]"
            style={{ backgroundColor: 'var(--bg-soft-card)', borderRadius: 32, zIndex: 0, ...shadowSide }}
          />
          <div className="category-image-box relative" style={{ zIndex: 1 }}>
            <img src={image} alt={alt} className="category-image" />
          </div>
        </div>
      </SlideIn>
      <SlideIn direction={textDirection} delay={0.1} className="w-full md:w-1/2">
        <h2
          className="font-headline mb-4 category-heading"
          style={{ fontSize: 'clamp(38px, 4.2vw, 52px)', fontWeight: 550, color: 'var(--ink-dark)', letterSpacing: '0.08em' }}
        >
          {title}
        </h2>
        <p
          className="font-body mb-8"
          style={{ fontSize: 16, fontWeight: 400, color: 'var(--text-secondary)', lineHeight: 1.85, opacity: 0.88 }}
        >
          {description}
        </p>
        <Link
          to={href}
          className="btn-premium inline-flex font-body uppercase rounded-full"
          style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.22em', padding: '14px 30px', backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)' }}
        >
          Explore Services
        </Link>
      </SlideIn>
    </div>
  );
}

export default function CategoriesSection() {
  return (
    <section id="main-categories" style={{ background: 'var(--bg-section)', paddingTop: 100, paddingBottom: 100 }} className="px-6 md:px-20">
      <SectionHeading
        label="What We Offer"
        title="Our Services"
        subtitle="Curated grooming experiences for every need — crafted with precision."
      />

      <div className="max-w-[1100px] mx-auto space-y-24 md:space-y-32">
        <CategoryBlock title="WOMEN" description="Refined beauty rituals for the modern woman." href="/services/women" image={womenImg} alt="Women services" />
        <CategoryBlock title="MEN" description="Precision grooming crafted for gentlemen." href="/services/men" image={menImg} alt="Men services" reverse />
        <CategoryBlock title="KIDS" description="Gentle care for little ones in a calm setting." href="/services/kids" image={kidsImg} alt="Kids services" />
      </div>
    </section>
  );
}
