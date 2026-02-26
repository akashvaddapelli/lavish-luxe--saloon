import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Star } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading';
import FadeUp from '../ui/FadeUp';

const fallbackReviews = [
  { id: '1', rating: 5, review_text: 'Absolutely loved my experience at LUXE! The keratin treatment transformed my hair completely. The ambiance is so calming.', user_name: 'Priya S.', service: 'Keratin Treatment' },
  { id: '2', rating: 5, review_text: 'Best salon in the city. The stylists really listen to what you want. My balayage turned out perfectly.', user_name: 'Ananya M.', service: 'Balayage' },
  { id: '3', rating: 5, review_text: 'The hot towel shave is an absolute must-try. It\'s not just a shave, it\'s a ritual.', user_name: 'Rajesh K.', service: 'Hot Towel Shave' },
  { id: '4', rating: 4, review_text: 'Went for the couple\'s spa package for our anniversary. Everything was perfect. Highly recommend!', user_name: 'Deepika & Arjun', service: "Couple's Spa" },
  { id: '5', rating: 5, review_text: 'My bridal trial was exceptional. The makeup artist understood my skin tone perfectly.', user_name: 'Meera P.', service: 'Bridal Trial' },
  { id: '6', rating: 5, review_text: 'The kids haircut service is so thoughtful. My 4-year-old actually enjoyed it!', user_name: 'Sneha R.', service: 'Kids Haircut' },
];

export default function ReviewsSection() {
  const { data: reviews } = useQuery({
    queryKey: ['reviews-home'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reviews')
        .select('*, profiles(full_name), services(name)')
        .order('created_at', { ascending: false })
        .limit(6);
      if (error) throw error;
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });

  const displayReviews = reviews && reviews.length > 0
    ? reviews.map(r => ({
        id: r.id, rating: r.rating,
        review_text: r.review_text || '',
        user_name: (r.profiles as any)?.full_name || 'Happy Client',
        service: (r.services as any)?.name || 'Service',
      }))
    : fallbackReviews;

  return (
    <section className="py-14 md:py-20 px-4 md:px-8">
      <SectionHeading label="What They Say" title="Client Stories" subtitle="Real experiences from our valued guests." />

      <FadeUp className="text-center mb-10">
        <span className="font-display font-light text-[56px] md:text-[72px]" style={{ color: 'var(--text-primary)' }}>4.9</span>
        <div className="flex items-center justify-center gap-1 mb-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} size={18} fill="var(--text-primary)" strokeWidth={0} />
          ))}
        </div>
        <p className="font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>Based on 1,240+ reviews</p>
      </FadeUp>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 max-w-[1200px] mx-auto">
        {displayReviews.map((review, i) => (
          <FadeUp key={review.id} delay={i * 0.05}>
            <div
              className="rounded-[24px] p-6 h-full flex flex-col"
              style={{ backgroundColor: 'var(--bg-surface)', boxShadow: 'var(--shadow-card)' }}
            >
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: review.rating }).map((_, s) => (
                  <Star key={s} size={14} fill="var(--sage)" stroke="var(--sage)" />
                ))}
              </div>
              <p className="font-body text-[14px] leading-relaxed flex-1 mb-4" style={{ color: 'var(--text-primary)' }}>
                "{review.review_text}"
              </p>
              <div className="pt-4 border-t" style={{ borderColor: 'var(--border-default)' }}>
                <span className="font-body text-[13px] font-medium block" style={{ color: 'var(--text-primary)' }}>{review.user_name}</span>
                <span className="font-body text-[12px]" style={{ color: 'var(--text-muted)' }}>{review.service}</span>
              </div>
            </div>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}
