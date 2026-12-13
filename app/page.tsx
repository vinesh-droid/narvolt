import { Hero } from '@/components/home/Hero';
import {
  AudienceCards,
  BrandGrid,
  ExplorerPromo,
  GuideCards,
  PopularProducts,
  QuickOrderBand,
} from '@/components/home/HomeSections';

export default function Home() {
  return (
    <>
      <Hero />
      <AudienceCards />
      <ExplorerPromo />
      <PopularProducts />
      <QuickOrderBand />
      <BrandGrid />
      <GuideCards />
    </>
  );
}
