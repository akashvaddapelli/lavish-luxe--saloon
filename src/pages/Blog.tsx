import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Clock } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import SectionHeading from '@/components/ui/SectionHeading';
import FadeUp from '@/components/ui/FadeUp';
import FooterSection from '@/components/home/FooterSection';

const fallbackPosts = [
  { id: '1', title: '10 Hair Care Tips for the Indian Summer', excerpt: 'Beat the heat and humidity with these expert-approved hair care routines that keep your locks healthy and shiny all season.', category: 'Hair Care', read_time_mins: 4, cover_image_url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&q=75', slug: 'hair-care-tips-summer' },
  { id: '2', title: 'The Complete Guide to Pre-Bridal Skincare', excerpt: 'Start your bridal skincare journey 6 months before the big day. Here is everything you need to know for that perfect wedding glow.', category: 'Bridal', read_time_mins: 6, cover_image_url: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&q=75', slug: 'pre-bridal-skincare-guide' },
  { id: '3', title: 'Men\'s Grooming: Beyond the Basics', excerpt: 'From beard care to skincare routines, discover the modern man\'s essential grooming guide crafted by our expert stylists.', category: "Men's Grooming", read_time_mins: 5, cover_image_url: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=600&q=75', slug: 'mens-grooming-guide' },
  { id: '4', title: 'Understanding Your Skin Type: A Visual Guide', excerpt: 'Learn how to identify your skin type and choose the right treatments. Our dermatologists break it down simply.', category: 'Skincare', read_time_mins: 3, cover_image_url: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&q=75', slug: 'skin-type-guide' },
  { id: '5', title: 'The Benefits of Regular Spa Visits', excerpt: 'Why spa sessions aren\'t just luxury — they are essential for your mental and physical well-being. Science backs it up.', category: 'Wellness', read_time_mins: 4, cover_image_url: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600&q=75', slug: 'benefits-spa-visits' },
  { id: '6', title: 'Nail Trends 2026: What\'s Hot This Year', excerpt: 'From chrome finishes to 3D nail art — explore the biggest nail trends that are taking over salons worldwide.', category: 'Nails', read_time_mins: 3, cover_image_url: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=600&q=75', slug: 'nail-trends-2026' },
];

export default function BlogPage() {
  const { data: posts } = useQuery({
    queryKey: ['blog-posts'],
    queryFn: async () => {
      const { data, error } = await supabase.from('blog_posts').select('*').order('created_at', { ascending: false }).limit(12);
      if (error) throw error;
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });

  const displayPosts = posts && posts.length > 0 ? posts : fallbackPosts;

  return (
    <Layout>
      <div className="pt-20 md:pt-28 pb-12 md:pb-20">
        <SectionHeading label="Beauty Journal" title="The LUXE Blog" subtitle="Tips, trends, and stories from the world of grooming." />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6 max-w-6xl mx-auto px-4">
          {displayPosts.map((post, i) => (
            <FadeUp key={post.id} delay={i * 0.06}>
              <article className="rounded-xl overflow-hidden border group transition-all duration-300 hover:-translate-y-1"
                style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)', boxShadow: 'var(--shadow-card)' }}>
                {post.cover_image_url && (
                  <div className="aspect-[16/10] overflow-hidden">
                    <img src={post.cover_image_url} alt={post.title} loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                )}
                <div className="p-5">
                  {post.category && (
                    <span className="font-caption text-[10px] uppercase tracking-[1.5px] mb-2 inline-block"
                      style={{ color: 'var(--gold)' }}>{post.category}</span>
                  )}
                  <h3 className="font-display text-[20px] leading-tight mb-2" style={{ color: 'var(--text-primary)' }}>{post.title}</h3>
                  <p className="font-body text-[13px] line-clamp-2 mb-3" style={{ color: 'var(--text-muted)' }}>{post.excerpt}</p>
                  <div className="flex items-center gap-1">
                    <Clock size={12} style={{ color: 'var(--text-muted)' }} />
                    <span className="font-body text-[12px]" style={{ color: 'var(--text-muted)' }}>{post.read_time_mins} min read</span>
                  </div>
                </div>
              </article>
            </FadeUp>
          ))}
        </div>
      </div>
      <FooterSection />
    </Layout>
  );
}
