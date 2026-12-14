/** All money is stored in integer cents (AUD, ex GST) to avoid rounding errors. */
export type Cents = number;

export interface Spec {
  /** Machine key, used by category filters (e.g. "poles", "current"). */
  key: string;
  label: string;
  value: string;
  unit?: string;
}

export interface PriceBreak {
  minQty: number;
  price: Cents;
}

export type StockLocation = 'Warehouse' | 'Supplier';

export interface StockLevel {
  location: StockLocation;
  qty: number;
}

export interface Download {
  label: string;
  type: 'datasheet' | 'cad' | 'doc' | 'install';
  url: string;
}

export interface Product {
  id: string;
  slug: string;
  /** Brand.slug */
  brand: string;
  series: string;
  mfrPartNo: string;
  narvoltCode: string;
  title: string;
  description: string;
  categorySlug: string;
  specs: Spec[];
  price: Cents;
  priceBreaks: PriceBreak[];
  stock: StockLevel[];
  /** Supplier lead time in days; null shows the [DAYS] placeholder. */
  leadTimeDays: number | null;
  images: string[];
  downloads: Download[];
  /** Product ids */
  accessories: string[];
  /** Product ids */
  alternatives: string[];
  /** Seed part numbers have not been checked against manufacturer data. */
  verified: boolean;
  /** Higher = shown in "Popular this week". */
  popularity?: number;
  /** No sell price yet: shows "Price on request" and goes to a quote, not the cart. */
  priceOnRequest?: boolean;
  /** Selling unit from the sourcing list, e.g. "each", "pack", "100 m roll". */
  unit?: string;
  packQty?: number;
  /** False when the manufacturer part number is still to be confirmed. */
  hasPartNo?: boolean;
  /** Master sourcing list line, e.g. NV-00123. */
  lineId?: string;
}

export type FacetType = 'checkbox' | 'chips' | 'select';

export interface Facet {
  key: string;
  label: string;
  type: FacetType;
}

export interface Category {
  slug: string;
  name: string;
  parentSlug?: string;
  facets: Facet[];
  intro?: string;
  guideSlug?: string;
}

export interface Brand {
  slug: string;
  name: string;
  logo?: string;
  intro: string;
  /** Shown in the home page brand grid. */
  featured?: boolean;
  ranges: { name: string; desc: string; categorySlug: string }[];
}
