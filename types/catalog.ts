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

export type StockLocation = 'St Marys warehouse' | 'Supplier';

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
  ranges: { name: string; desc: string; categorySlug: string }[];
}

export type PartStyle =
  | 'module'
  | 'busbar'
  | 'drive'
  | 'meter'
  | 'mccb'
  | 'network'
  | 'terminals'
  | 'duct'
  | 'safety'
  | 'psu'
  | 'hmi'
  | 'gland';

export interface PanelPart {
  label: string;
  cat: string;
  desc: string;
  categorySlug: string;
  /** Assembled position and size on the 760×560 stage. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Offset applied when exploded. */
  dx: number;
  dy: number;
  style: PartStyle;
}

export interface Panel {
  id: 'switchboard' | 'motor-control' | 'automation';
  name: string;
  hint: string;
  parts: PanelPart[];
}
