import ServicesPageContent from '@/components/services/ServicesPageContent';

export default async function ServicesCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  return <ServicesPageContent categorySlug={category} />;
}
