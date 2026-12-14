import type { Category, Product } from '@/types/catalog';
import { specValue } from './catalog';
import { stockStatus } from './stock';

/** Filter state as stored in the URL: ?brand=abb,siemens&poles=1P&stock=1&sort=price-asc */
export interface FilterState {
  values: Record<string, string[]>;
  inStock: boolean;
  sort: SortKey;
}

export const sortOptions = [
  { key: 'relevance', label: 'Most popular' },
  { key: 'price-asc', label: 'Price: low to high' },
  { key: 'price-desc', label: 'Price: high to low' },
  { key: 'part', label: 'Part number A–Z' },
  { key: 'stock', label: 'Stock: most first' },
] as const;
export type SortKey = (typeof sortOptions)[number]['key'];

type Params = Record<string, string | string[] | undefined>;

export function parseFilters(params: Params, category: Category): FilterState {
  const values: Record<string, string[]> = {};
  for (const f of category.facets) {
    const raw = params[f.key];
    const str = Array.isArray(raw) ? raw.join(',') : raw;
    if (str) values[f.key] = str.split(',').filter(Boolean);
  }
  const sortRaw = typeof params.sort === 'string' ? params.sort : 'relevance';
  const sort = (sortOptions.some((o) => o.key === sortRaw) ? sortRaw : 'relevance') as SortKey;
  return { values, inStock: params.stock === '1', sort };
}

/** Value of a facet for a product: brand comes from the product, everything else from specs. */
export function facetValue(product: Product, key: string): string | undefined {
  return key === 'brand' ? product.brand : specValue(product, key);
}

function matches(product: Product, state: FilterState, skipKey?: string): boolean {
  for (const [key, selected] of Object.entries(state.values)) {
    if (key === skipKey || selected.length === 0) continue;
    const v = facetValue(product, key);
    if (!v || !selected.includes(v)) return false;
  }
  if (state.inStock && stockStatus(product) !== 'in-stock') return false;
  return true;
}

const stockQty = (p: Product) =>
  p.stock.reduce((s, l) => s + (l.location === 'Warehouse' ? l.qty : 0), 0);

const poa = (p: Product) => (p.priceOnRequest ? 1 : 0);

export function applyFilters(products: Product[], state: FilterState): Product[] {
  const out = products.filter((p) => matches(p, state));
  switch (state.sort) {
    // "Price on request" items always sort after priced ones
    case 'price-asc':
      return out.sort((a, z) => poa(a) - poa(z) || a.price - z.price);
    case 'price-desc':
      return out.sort((a, z) => poa(a) - poa(z) || z.price - a.price);
    case 'part':
      return out.sort(
        (a, z) =>
          Number(a.hasPartNo === false) - Number(z.hasPartNo === false) ||
          a.mfrPartNo.localeCompare(z.mfrPartNo),
      );
    case 'stock':
      return out.sort((a, z) => stockQty(z) - stockQty(a));
    default:
      return out.sort((a, z) => (z.popularity ?? 0) - (a.popularity ?? 0));
  }
}

/** Options for one facet with counts, given the other active filters. */
export function facetOptions(
  products: Product[],
  state: FilterState,
  key: string,
): { value: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of products) {
    const v = facetValue(p, key);
    if (!v) continue;
    if (!counts.has(v)) counts.set(v, 0);
    if (matches(p, state, key)) counts.set(v, counts.get(v)! + 1);
  }
  return [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, z) => {
      const na = parseFloat(a.value);
      const nz = parseFloat(z.value);
      return !isNaN(na) && !isNaN(nz) ? na - nz : a.value.localeCompare(z.value);
    });
}

/** Builds the query string for a filter state (empty values are dropped). */
export function toQuery(state: FilterState): string {
  const q = new URLSearchParams();
  for (const [key, vals] of Object.entries(state.values))
    if (vals.length) q.set(key, vals.join(','));
  if (state.inStock) q.set('stock', '1');
  if (state.sort !== 'relevance') q.set('sort', state.sort);
  const s = q.toString();
  return s ? `?${s}` : '';
}

export function toggleValue(state: FilterState, key: string, value: string): FilterState {
  const current = state.values[key] ?? [];
  const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
  return { ...state, values: { ...state.values, [key]: next } };
}
