/*
 * The ONLY module that reads catalogue data.
 * To move to Shopify B2B, BigCommerce B2B or another API, re-implement these
 * functions (make them async if needed) and leave the rest of the app alone.
 */
import { products } from '@/data/products';
import { categories, menuGroups } from '@/data/categories';
import { brands } from '@/data/brands';
import type { Brand, Category, Product } from '@/types/catalog';

export function allProducts(): Product[] {
  return products;
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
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
