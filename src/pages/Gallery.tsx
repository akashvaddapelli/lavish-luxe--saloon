import { Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import SectionHeading from '@/components/ui/SectionHeading';
import FadeUp from '@/components/ui/FadeUp';
import FooterSection from '@/components/home/FooterSection';
import ServiceBreadcrumb from '@/components/ui/ServiceBreadcrumb';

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

export default function GalleryPage() {
  return (
    <Layout>
      <div
        className="pt-12 pb-20 md:pb-28 px-6 md:px-20"
        style={{
          background: 'var(--bg-section)',
          animation: 'gallery-enter 0.6s ease both',
        }}
      >
        {/* Breadcrumb */}
        <div className="max-w-[1000px] mx-auto mt-2 mb-4">
          <ServiceBreadcrumb
            backLabel="Back to Home"
            backTo="/"
            items={[
              { label: 'Home', to: '/' },
              { label: 'Gallery' },
            ]}
          />
        </div>

        <SectionHeading label="Our Work" title="The Gallery" subtitle="A glimpse of the transformations we create every day." />

        {/* Same grid as home */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-5 max-w-[1000px] mx-auto">
          {galleryImages.map((img, i) => (
            <FadeUp key={i} delay={i * 0.05}>
              <div
                className="relative overflow-hidden aspect-[4/5] group cursor-pointer"
                style={{ borderRadius: '24px' }}
              >
                <img
                  src={img.url}
                  alt={img.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                {/* Hover dark overlay */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{ background: 'rgba(44,27,20,0.25)', borderRadius: '24px' }}
                />
                {/* Bottom gradient + text (always visible) */}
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
      </div>
      <FooterSection />

      {/* Page-load animation keyframe */}
      <style>{`
        @keyframes gallery-enter {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </Layout>
  );
}
