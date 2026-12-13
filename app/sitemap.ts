import type { MetadataRoute } from 'next';
import { allBrands, allCategories, allProducts, categoryHref } from '@/lib/catalog';
import { guides } from '@/lib/guides';
import { absolute } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '/',
    '/quick-order',
    '/explore',
    '/brands',
    '/guides',
    '/trade-account',
    '/contact',
    ...allCategories().map((c) => categoryHref(c.slug)),
    ...allProducts().map((p) => `/p/${p.slug}`),
    ...allBrands().map((b) => `/brands/${b.slug}`),
    ...guides.map((g) => `/guides/${g.slug}`),
  ];
  return paths.map((p) => ({ url: absolute(p) }));
}
