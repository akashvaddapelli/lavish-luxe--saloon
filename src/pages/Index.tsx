import Layout from '@/components/layout/Layout';
import HeroSection from '@/components/home/HeroSection';
import CategoriesSection from '@/components/home/CategoriesSection';
import PopularServicesSection from '@/components/home/PopularServicesSection';
import StatsSection from '@/components/home/StatsSection';
import TeamSection from '@/components/home/TeamSection';
import CTASection from '@/components/home/CTASection';
import FooterSection from '@/components/home/FooterSection';

export default function Index() {
  return (
    <Layout>
      <HeroSection />
      <CategoriesSection />
      <StatsSection />
      <PopularServicesSection />
      <TeamSection />
      <CTASection />
      <FooterSection />
    </Layout>
  );
}
