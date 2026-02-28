import { Link } from 'react-router-dom';
import SectionHeading from '../ui/SectionHeading';
import FadeUp from '../ui/FadeUp';

import galleryHair from '@/assets/gallery-hair.png';
import galleryFacial from '@/assets/gallery-facial.png';
import galleryNails from '@/assets/gallery-nails.png';
import galleryBridal from '@/assets/gallery-bridal.png';
import gallerySpa from '@/assets/gallery-spa.png';
import galleryBeard from '@/assets/gallery-beard.png';

const galleryImages = [
  { url: galleryHair, title: 'Styling Suite', cat: 'Hair' },
  { url: galleryFacial, title: 'Glow Facial', cat: 'Skin' },
  { url: galleryNails, title: 'Nail Art', cat: 'Nails' },
  { url: galleryBridal, title: 'Bridal Glam', cat: 'Bridal' },
  { url: gallerySpa, title: 'Deep Tissue', cat: 'Spa' },
  { url: galleryBeard, title: 'Beard Sculpt', cat: "Men's" },
];

export default function GalleryPreview() {
  return (
    <section className="py-20 md:py-28 px-6 md:px-20" style={{ background: 'var(--bg-section)' }}>
      <SectionHeading label="Our Work" title="The Gallery" subtitle="A glimpse of the transformations we create every day." />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-5 max-w-[1000px] mx-auto">
        {galleryImages.map((img, i) => (
          <FadeUp key={i} delay={i * 0.1}>
            <div
              className="relative overflow-hidden aspect-[4/5] group cursor-pointer"
              style={{ borderRadius: '24px', transition: 'box-shadow 0.5s cubic-bezier(0.22, 1, 0.36, 1)' }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 12px 32px -8px rgba(44,27,20,0.25)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; }}
            >
              <img
                src={img.url}
                alt={img.title}
                loading="lazy"
                className="w-full h-full object-cover transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] group-hover:brightness-105"
              />
              {/* Hover overlay */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400 ease-out pointer-events-none"
                style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.0), rgba(0,0,0,0.25))', borderRadius: '24px' }}
              />
              {/* Hover + icon */}
              <div
                className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-400 ease-out pointer-events-none"
              >
                <span
                  className="w-10 h-10 rounded-full flex items-center justify-center font-headline text-lg"
                  style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#FFFFFF', backdropFilter: 'blur(4px)' }}
                >
                  +
                </span>
              </div>
              {/* Bottom gradient + text */}
              <div
                className="absolute inset-0 flex flex-col justify-end p-5"
                style={{ background: 'linear-gradient(to top, rgba(44,27,20,0.55) 0%, transparent 50%)', borderRadius: '24px' }}
              >
                <span className="font-display italic text-[18px]" style={{ color: '#FFFFFF' }}>{img.title}</span>
                <span className="font-body text-[11px] tracking-[2px] uppercase" style={{ color: '#C6A78F', fontWeight: 500 }}>{img.cat}</span>
              </div>
            </div>
          </FadeUp>
        ))}
      </div>
      <FadeUp className="text-center mt-10">
        <Link
          to="/gallery"
          className="btn-lift font-body text-[11px] tracking-[0.14em] uppercase px-8 py-3.5 rounded-full border inline-flex items-center gap-2 min-h-[44px]"
          style={{ borderColor: 'var(--clay-border-strong)', color: 'var(--ink-dark)', fontWeight: 400 }}
        >
          View Full Gallery →
        </Link>
      </FadeUp>
    </section>
  );
}
