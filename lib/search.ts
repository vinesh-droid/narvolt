/*
 * Search lives behind this one interface. To move to Algolia or Typesense,
 * replace the body of searchProducts() and keep the SearchResult shape.
 */
import Fuse from 'fuse.js';
import type { Brand, Category, Product } from '@/types/catalog';
import { allBrands, allCategories, allProducts, brandName, getCategory } from './catalog';
import { looksLikePart, normalisePart } from './part-number';

export type MatchType = 'prefix' | 'contains' | 'words' | 'fuzzy';

export interface PartHit {
  product: Product;
  match: MatchType;
}

export interface SearchResult {
  query: string;
  parts: PartHit[];
  categories: Category[];
  brands: Brand[];
  /** Suggested part number when nothing matched exactly. */
  didYouMean?: string;
}

interface Indexed {
  product: Product;
  part: string;
  code: string;
  haystack: string;
  haystackTight: string;
}

let index: Indexed[] | null = null;
let fuse: Fuse<Indexed> | null = null;

function build() {
  if (index) return;
  index = allProducts().map((p) => {
    const haystack = [
      p.mfrPartNo,
      p.title,
      p.series,
      brandName(p.brand),
      getCategory(p.categorySlug)?.name ?? '',
      ...p.specs.map((s) => `${s.value}${s.unit ? ` ${s.unit}` : ''}`),
    ]
      .join(' ')
      .toLowerCase();
    return {
      product: p,
      part: normalisePart(p.mfrPartNo),
      code: normalisePart(p.narvoltCode),
      haystack,
      haystackTight: haystack.replace(/\s+/g, ''),
    };
  });
  fuse = new Fuse(index, {
    keys: [
      { name: 'part', weight: 3 },
      { name: 'product.title', weight: 1 },
    ],
    threshold: 0.4,
    ignoreLocation: true,
    includeScore: true,
  });
}

function wordsMatch(item: Indexed, words: string[]): boolean {
  return words.every(
    (w) => item.haystack.includes(w) || item.haystackTight.includes(w.replace(/\s+/g, '')),
  );
}

export function searchProducts(rawQuery: string, opts: { limit?: number } = {}): SearchResult {
  build();
  const query = rawQuery.trim();
  const limit = opts.limit ?? 50;
  const empty: SearchResult = { query, parts: [], categories: [], brands: [] };
  if (!query) return empty;

  const q = normalisePart(query);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const seen = new Set<string>();
  const hits: PartHit[] = [];
  const push = (product: Product, match: MatchType) => {
    if (seen.has(product.id)) return;
    seen.add(product.id);
    hits.push({ product, match });
  };

  // 1. Part number / Narvolt code prefix (ranks first), shortest part first.
  index!
    .filter((i) => q && (i.part.startsWith(q) || i.code.startsWith(q)))
    .sort((a, z) => a.part.length - z.part.length || a.part.localeCompare(z.part))
    .forEach((i) => push(i.product, 'prefix'));
  // 2. Part number contains the query.
  index!
    .filter((i) => q.length >= 3 && i.part.includes(q))
    .forEach((i) => push(i.product, 'contains'));
  // 3. Every word appears in the title/specs/brand/category.
  index!.filter((i) => wordsMatch(i, words)).forEach((i) => push(i.product, 'words'));

  let didYouMean: string | undefined;
  // 4. Fuzzy fallback, only when nothing else matched.
  if (hits.length === 0) {
    const fuzzy = fuse!.search(looksLikePart(query) ? q : query, { limit: 8 });
    fuzzy.forEach((r) => push(r.item.product, 'fuzzy'));
    if (fuzzy[0]) didYouMean = fuzzy[0].item.product.mfrPartNo;
  }

  const lower = query.toLowerCase();
  const categories = allCategories().filter(
    (c) =>
      c.name.toLowerCase().includes(lower) ||
      c.slug.includes(lower) ||
      words.some((w) => w.length > 2 && c.name.toLowerCase().includes(w)),
  );
  const brands = allBrands().filter(
    (b) =>
      b.name.toLowerCase().includes(lower) ||
      (lower.length > 2 && b.name.toLowerCase().startsWith(words[0] ?? '')),
  );

  return {
    query,
    parts: hits.slice(0, limit),
    categories: categories.slice(0, 6),
    brands: brands.slice(0, 4),
    didYouMean,
  };
}
