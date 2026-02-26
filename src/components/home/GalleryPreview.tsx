import { Link } from 'react-router-dom';
import SectionHeading from '../ui/SectionHeading';
import FadeUp from '../ui/FadeUp';

const galleryImages = [
  { url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&q=75', title: 'Classic Cut', cat: 'Hair' },
  { url: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&q=75', title: 'Glow Facial', cat: 'Skin' },
  { url: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=600&q=75', title: 'Nail Art', cat: 'Nails' },
  { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&q=75', title: 'Bridal Glam', cat: 'Bridal' },
  { url: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600&q=75', title: 'Deep Tissue', cat: 'Spa' },
  { url: 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=600&q=75', title: 'Beard Sculpt', cat: "Men's" },
];

export default function GalleryPreview() {
  return (
    <section className="py-12 md:py-20 px-4 md:px-10" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      <SectionHeading
        label="Our Work"
        title="The Gallery"
        subtitle="A glimpse of the transformations we create every day."
      />

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 max-w-5xl mx-auto">
        {galleryImages.map((img, i) => (
          <FadeUp key={i} delay={i * 0.06}>
            <div className="relative rounded-xl overflow-hidden group aspect-[4/5]">
              <img
                src={img.url}
                alt={img.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 group-active:scale-105"
              />
              <div
                className="absolute inset-0 flex flex-col justify-end p-4 opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity duration-300"
                style={{ background: 'linear-gradient(to top, rgba(12,10,8,0.85) 0%, transparent 60%)' }}
              >
                <span className="font-display text-[18px]" style={{ color: 'var(--text-primary)' }}>{img.title}</span>
                <span className="font-caption text-[10px] uppercase tracking-[1.5px]" style={{ color: 'var(--gold)' }}>{img.cat}</span>
              </div>
            </div>
          </FadeUp>
        ))}
      </div>

      <FadeUp className="text-center mt-8">
        <Link
          to="/gallery"
          className="font-logo text-[11px] uppercase tracking-[2px] px-6 py-3 rounded-full border inline-flex items-center gap-2 min-h-[44px] transition-colors"
          style={{ borderColor: 'var(--gold-border-strong)', color: 'var(--gold)' }}
        >
          View Full Gallery →
        </Link>
      </FadeUp>
    </section>
  );
}
