import Layout from '@/components/layout/Layout';
import HeroSection from '@/components/home/HeroSection';
import CategoriesSection from '@/components/home/CategoriesSection';
import PopularServicesSection from '@/components/home/PopularServicesSection';
import StatsSection from '@/components/home/StatsSection';
import GalleryPreview from '@/components/home/GalleryPreview';
import ReviewsSection from '@/components/home/ReviewsSection';
import TeamSection from '@/components/home/TeamSection';
import CTASection from '@/components/home/CTASection';
import ContactPreview from '@/components/home/ContactPreview';
import NewsletterSection from '@/components/home/NewsletterSection';
import FooterSection from '@/components/home/FooterSection';

export default function Index() {
  return (
    <Layout>
      <HeroSection />
      <CategoriesSection />
      <StatsSection />
      <PopularServicesSection />
      <GalleryPreview />
      <ReviewsSection />
      <TeamSection />
      <CTASection />
      <ContactPreview />
      <NewsletterSection />
      <FooterSection />
    </Layout>
  );
}
