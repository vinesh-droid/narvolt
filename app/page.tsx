import { Hero } from '@/components/home/Hero';
import {
  BrandGrid,
  GuideCards,
  PopularProducts,
  PromiseStrip,
  QuickOrderBand,
  ShopByCategory,
} from '@/components/home/HomeSections';

export default function Home() {
  return (
    <>
      <Hero />
      <PromiseStrip />
      <PopularProducts />
      <ShopByCategory />
      <BrandGrid />
      <QuickOrderBand />
      <GuideCards />
    </>
  );
}
