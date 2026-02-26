import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import SectionHeading from '@/components/ui/SectionHeading';
import FadeUp from '@/components/ui/FadeUp';
import FooterSection from '@/components/home/FooterSection';

const categories = ['All', 'Hair', 'Skin', 'Nails', 'Bridal', 'Spa', "Men's", 'Kids'];

const galleryItems = [
  { url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800&q=80', title: 'Textured Crop', category: 'Hair' },
  { url: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=800&q=80', title: 'Precision Fade', category: 'Hair' },
  { url: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80', title: 'Gold Glow Facial', category: 'Skin' },
  { url: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800&q=80', title: 'Crystal Nail Art', category: 'Nails' },
  { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80', title: 'Bridal Elegance', category: 'Bridal' },
  { url: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80', title: 'Deep Tissue', category: 'Spa' },
  { url: 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=800&q=80', title: 'Beard Sculpting', category: "Men's" },
  { url: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=800&q=80', title: 'Hot Towel Shave', category: "Men's" },
  { url: 'https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=800&q=80', title: 'Aromatherapy', category: 'Spa' },
  { url: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=800&q=80', title: 'Glam Makeup', category: 'Bridal' },
  { url: 'https://images.unsplash.com/photo-1516478177764-9fe5bd7e9717?w=800&q=80', title: 'Kids Styling', category: 'Kids' },
  { url: 'https://images.unsplash.com/photo-1534297635766-a262cdcb8ee4?w=800&q=80', title: 'Salon Tools', category: 'Hair' },
  { url: 'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=800&q=80', title: "Couple's Spa", category: 'Spa' },
  { url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80', title: 'Steam Room', category: 'Spa' },
  { url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80', title: 'Detox Ritual', category: 'Skin' },
  { url: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=800&q=80', title: 'Ayurvedic Care', category: 'Spa' },
];

export default function GalleryPage() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filtered = activeFilter === 'All' ? galleryItems : galleryItems.filter(g => g.category === activeFilter);

  return (
    <Layout>
      <div className="pt-20 md:pt-28 pb-12 md:pb-20">
        <SectionHeading label="Our Work" title="The Gallery" subtitle="Every transformation tells a story." />

        {/* Filters */}
        <div className="px-4 mb-8">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide max-w-5xl mx-auto pb-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveFilter(cat)}
                className="font-logo text-[10px] uppercase tracking-[2px] px-4 py-2 rounded-full whitespace-nowrap min-h-[44px] transition-all"
                style={{
                  backgroundColor: activeFilter === cat ? 'var(--gold)' : 'var(--bg-card)',
                  color: activeFilter === cat ? 'var(--bg-primary)' : 'var(--text-secondary)',
                  border: `1px solid ${activeFilter === cat ? 'var(--gold)' : 'var(--gold-border)'}`,
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="px-4 md:px-10">
          <motion.div layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 max-w-6xl mx-auto">
            <AnimatePresence mode="popLayout">
              {filtered.map((item, i) => (
                <motion.div
                  key={item.url}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                >
                  <div
                    className="relative rounded-xl overflow-hidden cursor-pointer group aspect-[4/5]"
                    onClick={() => setLightboxIndex(i)}
                  >
                    <img src={item.url} alt={item.title} loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 flex flex-col justify-end p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      style={{ background: 'linear-gradient(to top, rgba(12,10,8,0.8) 0%, transparent 50%)' }}>
                      <span className="font-display text-[16px]" style={{ color: 'var(--text-primary)' }}>{item.title}</span>
                      <span className="font-caption text-[10px] uppercase tracking-[1px]" style={{ color: 'var(--gold)' }}>{item.category}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1050] flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(12,10,8,0.95)' }}
            onClick={() => setLightboxIndex(null)}
          >
            <button onClick={() => setLightboxIndex(null)} className="absolute top-4 right-4 w-11 h-11 flex items-center justify-center z-10" style={{ color: 'var(--text-primary)' }}>
              <X size={24} />
            </button>
            <button
              onClick={e => { e.stopPropagation(); setLightboxIndex(Math.max(0, lightboxIndex - 1)); }}
              className="absolute left-2 md:left-6 w-11 h-11 flex items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
            >
              <ChevronLeft size={20} />
            </button>
            <img
              src={filtered[lightboxIndex]?.url}
              alt={filtered[lightboxIndex]?.title}
              className="max-h-[80vh] max-w-full rounded-xl object-contain"
              onClick={e => e.stopPropagation()}
            />
            <button
              onClick={e => { e.stopPropagation(); setLightboxIndex(Math.min(filtered.length - 1, lightboxIndex + 1)); }}
              className="absolute right-2 md:right-6 w-11 h-11 flex items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
            >
              <ChevronRight size={20} />
            </button>
            <div className="absolute bottom-6 text-center">
              <span className="font-display text-[20px]" style={{ color: 'var(--text-primary)' }}>{filtered[lightboxIndex]?.title}</span>
              <span className="font-caption text-[11px] uppercase tracking-[1px] block mt-1" style={{ color: 'var(--gold)' }}>
                {lightboxIndex + 1} / {filtered.length}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <FooterSection />
    </Layout>
  );
}
