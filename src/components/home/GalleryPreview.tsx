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
    <section className="py-14 md:py-20 px-4 md:px-8">
      <SectionHeading label="Our Work" title="The Gallery" subtitle="A glimpse of the transformations we create every day." />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 max-w-[1000px] mx-auto">
        {galleryImages.map((img, i) => (
          <FadeUp key={i} delay={i * 0.05}>
            <div className="relative rounded-[var(--r-lg)] overflow-hidden group aspect-[4/5]">
              <img
                src={img.url}
                alt={img.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.015]"
              />
              <div
                className="absolute inset-0 flex flex-col justify-end p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: 'linear-gradient(to top, rgba(47,52,57,0.8) 0%, transparent 60%)' }}
              >
                <span className="font-display italic text-[18px]" style={{ color: 'var(--cream)' }}>{img.title}</span>
                <span className="font-body text-[11px] tracking-[1px] uppercase" style={{ color: 'var(--sage-light)', fontWeight: 300 }}>{img.cat}</span>
              </div>
            </div>
          </FadeUp>
        ))}
      </div>
      <FadeUp className="text-center mt-8">
        <Link
          to="/gallery"
          className="font-body text-[11px] tracking-[3px] uppercase px-6 py-3 rounded-full border inline-flex items-center gap-2 min-h-[44px] transition-all duration-200 hover:scale-[1.015]"
          style={{ borderColor: 'var(--sage-border)', color: 'var(--cream)', fontWeight: 300 }}
        >
          View Full Gallery →
        </Link>
      </FadeUp>
    </section>
  );
}
