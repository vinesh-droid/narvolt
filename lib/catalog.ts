/*
 * The ONLY module that reads catalogue data.
 * To move to Shopify B2B, BigCommerce B2B or another API, re-implement these
 * functions (make them async if needed) and leave the rest of the app alone.
 */
import { products as seedProducts } from '@/data/products';
import { categories, menuGroups } from '@/data/categories';
import { brands as brandPages } from '@/data/brands';
import type { Brand, Category, Product } from '@/types/catalog';
import { normalisePart } from './part-number';
import { rangeBrands, rangeProducts } from './range';

/** Priced sample products first, then the full range (skipping parts already listed). */
const products: Product[] = (() => {
  const seen = new Set(seedProducts.map((p) => normalisePart(p.mfrPartNo)));
  const all = rangeProducts();
  const range = all.filter((p) => !p.hasPartNo || !seen.has(normalisePart(p.mfrPartNo)));
  // Sample products borrow the manufacturer photo of the same part from the range.
  const photoByPart = new Map(
    all.filter((p) => p.hasPartNo && p.images.length).map((p) => [normalisePart(p.mfrPartNo), p.images]),
  );
  const seeds = seedProducts.map((p) =>
    p.images.length ? p : { ...p, images: photoByPart.get(normalisePart(p.mfrPartNo)) ?? p.images },
  );
  return [...seeds, ...range];
})();

const bySlug = new Map(products.map((p) => [p.slug, p]));
const byId = new Map(products.map((p) => [p.id, p]));

/** Brand pages from data/brands.ts, plus every other brand in the range. */
const brands: Brand[] = [
  ...brandPages.map((b) => ({ ...b, featured: true })),
  ...rangeBrands()
    .filter((rb) => !brandPages.some((b) => b.slug === rb.slug))
    .map((rb) => ({
      slug: rb.slug,
      name: rb.name,
      intro: `${rb.name} products in our range. Ask us for pricing and availability.`,
      ranges: [],
      featured: false,
    })),
].sort((a, z) => a.name.localeCompare(z.name));

export function allProducts(): Product[] {
  return products;
}

export function getProductBySlug(slug: string): Product | undefined {
  return bySlug.get(slug);
}

export function getProductById(id: string): Product | undefined {
  return byId.get(id);
}

export function getProductsByIds(ids: string[]): Product[] {
  return ids.map(getProductById).filter((p): p is Product => Boolean(p));
}

export function popularProducts(limit = 4): Product[] {
  return [...products].sort((a, z) => (z.popularity ?? 0) - (a.popularity ?? 0)).slice(0, limit);
}

export function allCategories(): Category[] {
  return categories;
}

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export function childCategories(parentSlug: string): Category[] {
  return categories.filter((c) => c.parentSlug === parentSlug);
}

export function menu(): { group: Category; children: Category[] }[] {
  return menuGroups.map((slug) => ({ group: getCategory(slug)!, children: childCategories(slug) }));
}

/** URL path for a category, e.g. /c/circuit-protection/mcb */
export function categoryHref(slug: string): string {
  const cat = getCategory(slug);
  if (!cat) return '/c';
  return cat.parentSlug ? `/c/${cat.parentSlug}/${cat.slug}` : `/c/${cat.slug}`;
}

/** Products in a category, including its subcategories. */
export function productsInCategory(slug: string): Product[] {
  const slugs = new Set([slug, ...childCategories(slug).map((c) => c.slug)]);
  return products.filter((p) => slugs.has(p.categorySlug));
}

export function allBrands(): Brand[] {
  return brands;
}

export function getBrand(slug: string): Brand | undefined {
  return brands.find((b) => b.slug === slug);
}

export function brandName(slug: string): string {
  return getBrand(slug)?.name ?? slug;
}

export function productsByBrand(slug: string): Product[] {
  return products.filter((p) => p.brand === slug);
}

export function specValue(product: Product, key: string): string | undefined {
  return product.specs.find((s) => s.key === key)?.value;
}
