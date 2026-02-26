import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Star } from 'lucide-react';
import { motion } from 'framer-motion';
import SectionHeading from '../ui/SectionHeading';
import FadeUp from '../ui/FadeUp';

const fallbackReviews = [
  { id: '1', rating: 5, review_text: 'Absolutely loved my experience at LUXE! The keratin treatment transformed my hair completely. The ambiance is so luxurious and calming.', user_name: 'Priya Sharma', service: 'Keratin Treatment' },
  { id: '2', rating: 5, review_text: 'Best salon experience in the city. The stylists really listen to what you want. My balayage turned out even better than the reference photo!', user_name: 'Ananya Mehta', service: 'Highlights & Balayage' },
  { id: '3', rating: 5, review_text: 'The hot towel shave is an absolute must-try for every man. It\'s not just a shave, it\'s a ritual. Will be coming back every month.', user_name: 'Rajesh Kumar', service: 'Hot Towel Shave' },
  { id: '4', rating: 4, review_text: 'Went for the couple\'s spa package for our anniversary. The private room, the aromatherapy, everything was perfect. Highly recommend!', user_name: 'Deepika & Arjun', service: "Couple's Package" },
  { id: '5', rating: 5, review_text: 'My bridal trial was exceptional. The makeup artist understood my skin tone perfectly. Can\'t wait for the big day!', user_name: 'Meera Patel', service: 'Bridal Trial' },
  { id: '6', rating: 5, review_text: 'The kids haircut service is so thoughtful. My 4-year-old actually enjoyed sitting in the chair. The stylist was incredibly patient and fun!', user_name: 'Sneha Reddy', service: 'Kids Haircut' },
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
        id: r.id,
        rating: r.rating,
        review_text: r.review_text || '',
        user_name: (r.profiles as any)?.full_name || 'Happy Client',
        service: (r.services as any)?.name || 'Service',
      }))
    : fallbackReviews;

  return (
    <section className="py-12 md:py-20 px-4 md:px-10">
      <SectionHeading
        label="What They Say"
        title="Client Stories"
        subtitle="Real experiences from our valued guests."
      />

      {/* Rating summary */}
      <FadeUp className="text-center mb-10">
        <span className="font-display font-semibold text-[56px] md:text-[72px]" style={{ color: 'var(--gold)' }}>4.9</span>
        <div className="flex items-center justify-center gap-1 mb-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} size={20} fill="var(--gold)" strokeWidth={0} />
          ))}
        </div>
        <p className="font-body text-[13px]" style={{ color: 'var(--text-muted)' }}>Based on 1,240+ reviews</p>
      </FadeUp>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 max-w-6xl mx-auto">
        {displayReviews.map((review, i) => (
          <FadeUp key={review.id} delay={i * 0.06}>
            <div
              className="rounded-xl p-5 md:p-6 border-t-2 h-full flex flex-col"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderTopColor: 'var(--gold)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <span className="font-display text-[60px] leading-none opacity-20" style={{ color: 'var(--gold)' }}>"</span>
              <p className="font-body text-[14px] italic leading-relaxed flex-1 -mt-6" style={{ color: 'var(--text-primary)' }}>
                {review.review_text}
              </p>
              <div className="mt-4 pt-4 border-t flex items-center justify-between" style={{ borderColor: 'var(--gold-border)' }}>
                <div>
                  <span className="font-logo text-[11px] uppercase tracking-[1px] block" style={{ color: 'var(--gold)' }}>{review.user_name}</span>
                  <span className="font-caption text-[10px]" style={{ color: 'var(--text-muted)' }}>{review.service}</span>
                </div>
                <div className="flex gap-0.5">
                  {Array.from({ length: review.rating }).map((_, s) => (
                    <Star key={s} size={12} fill="var(--gold)" strokeWidth={0} />
                  ))}
                </div>
              </div>
            </div>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}
