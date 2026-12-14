import { Hero } from '@/components/home/Hero';
import {
  AudienceCards,
  BrandGrid,
  GuideCards,
  PopularProducts,
  QuickOrderBand,
} from '@/components/home/HomeSections';

export default function Home() {
  return (
    <>
      <Hero />
      <AudienceCards />
      <PopularProducts />
      <QuickOrderBand />
      <BrandGrid />
      <GuideCards />
    </>
  );
}
