'use client';

import Layout from '@/components/layout/Layout';
import FooterSection from '@/components/home/FooterSection';
import SectionHeading from '@/components/ui/SectionHeading';
import Link from 'next/link';
import Image from 'next/image';

const galleryItems = [
  { src: '/assets/gallery-hair.png', title: 'Styling Suite', cat: 'Hair' },
  { src: '/assets/gallery-facial.png', title: 'Glow Facial', cat: 'Skin' },
  { src: '/assets/gallery-nails.png', title: 'Nail Art', cat: 'Nails' },
  { src: '/assets/gallery-bridal.png', title: 'Bridal Glam', cat: 'Bridal' },
  { src: '/assets/gallery-spa.png', title: 'Deep Tissue', cat: 'Spa' },
  { src: '/assets/gallery-beard.png', title: 'Beard Sculpt', cat: "Men's" },
];

export default function GalleryPage() {
  return (
    <Layout>
      <div className="pt-20 md:pt-28 pb-12 md:pb-20 px-6">
        <div className="max-w-[1000px] mx-auto text-sm mb-6">
          <Link href="/" className="font-body hover:opacity-70 transition-opacity" style={{ color: 'var(--text-muted)' }}>← Back to Home</Link>
        </div>
        <SectionHeading label="Our Work" title="The Gallery" subtitle="A glimpse of the transformations we create every day." />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-5 max-w-[1000px] mx-auto">
          {galleryItems.map((img, i) => (
            <div key={i} className="group relative overflow-hidden rounded-2xl aspect-[4/5]" style={{ backgroundColor: 'var(--bg-elevated)' }}>
              <Image src={img.src} alt={img.title} fill sizes="(max-width: 768px) 50vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                <div>
                  <span className="font-display text-white text-sm block">{img.title}</span>
                  <span className="font-caption text-white/70 text-xs uppercase tracking-wider">{img.cat}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <FooterSection />
    </Layout>
  );
}
