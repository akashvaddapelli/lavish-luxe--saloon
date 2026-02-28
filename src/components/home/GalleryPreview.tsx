import { Link } from 'react-router-dom';
import SectionHeading from '../ui/SectionHeading';
import FadeUp from '../ui/FadeUp';

const galleryImages = [
  { url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600&q=80', title: 'Styling Suite', cat: 'Hair' },
  { url: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&q=80', title: 'Glow Facial', cat: 'Skin' },
  { url: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=600&q=80', title: 'Nail Art', cat: 'Nails' },
  { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&q=80', title: 'Bridal Glam', cat: 'Bridal' },
  { url: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600&q=80', title: 'Deep Tissue', cat: 'Spa' },
  { url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&q=80', title: 'Beard Sculpt', cat: "Men's" },
];

export default function GalleryPreview() {
  return (
    <section className="py-20 md:py-28 px-6 md:px-20" style={{ background: 'var(--bg-section)' }}>
      <SectionHeading label="Our Work" title="The Gallery" subtitle="A glimpse of the transformations we create every day." />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-5 max-w-[1000px] mx-auto">
        {galleryImages.map((img, i) => (
          <FadeUp key={i} delay={i * 0.05}>
            <div className="relative overflow-hidden group aspect-[4/5]" style={{ borderRadius: '24px' }}>
               <img
                src={img.url}
                alt={img.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                style={{ filter: 'saturate(0.92)' }}
              />
              <div
                className="absolute inset-0 flex flex-col justify-end p-5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: 'linear-gradient(to top, rgba(44,27,20,0.8) 0%, transparent 60%)', borderRadius: '24px' }}
              >
                <span className="font-display italic text-[18px]" style={{ color: '#FFFFFF' }}>{img.title}</span>
                <span className="font-body text-[11px] tracking-[2px] uppercase" style={{ color: 'var(--accent-soft)', fontWeight: 300 }}>{img.cat}</span>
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
