/*
 * The full product range, generated from the master sourcing list by
 * scripts/build_range.py into data/range.json. Rows without a sell price are
 * "Price on request" products.
 */
import rangeData from '@/data/range.json';
import type { Brand, Product, Spec } from '@/types/catalog';

interface RangeItem {
  id: string;
  cat: string;
  type: string | null;
  brand: string;
  series: string | null;
  desc: string | null;
  rating: string | null;
  part: string | null;
  status: string | null;
  unit: string | null;
  pack: number;
  priority: string | null;
  alt: string | null;
  notes: string | null;
  price: number | null;
  lead: number | null;
  image: string | null;
}

const data = rangeData as { brands: { slug: string; name: string }[]; items: RangeItem[] };

const brandNames = new Map(data.brands.map((b) => [b.slug, b.name]));

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/** Filter values for the categories that have spec filters (see data/categories.ts). */
function derivedSpecs(r: RangeItem): Spec[] {
  const text = `${r.desc ?? ''} ${r.rating ?? ''}`;
  const out: Spec[] = [];
  const add = (key: string, label: string, value: string | undefined, unit?: string) => {
    if (value) out.push({ key, label, value, unit });
  };
  const amps = r.rating?.match(/^(\d+(?:\.\d+)?) A\b/)?.[1];
  switch (r.cat) {
    case 'mcb':
      add('poles', 'Poles', text.match(/\b(\d)P(?:\+N)?\b/)?.[0]);
      add('current', 'Rated current (In)', amps, 'A');
      add('curve', 'Trip curve', text.match(/\b([BCD]) curve\b/)?.[1]);
      add('icn', 'Breaking capacity (Icn)', text.match(/\b(\d+(?:\.\d+)?) kA\b/)?.[0]);
      break;
    case 'rcbo-rcd':
      add('current', 'Rated current (In)', amps, 'A');
      add('sensitivity', 'Sensitivity (IΔn)', text.match(/\b\d+ mA\b/)?.[0]);
      add('rcdType', 'RCD type', text.match(/\bType (AC|A|F|B)\b/)?.[0]);
      break;
    case 'contactors':
      add('current', 'AC-3 current', amps, 'A');
      break;
    case 'mpcb':
      add('range', 'Setting range', r.rating?.match(/^(\d+(?:\.\d+)?-\d+(?:\.\d+)?) A$/)?.[1], 'A');
      break;
    case 'power-supplies':
      add('power', 'Output power', text.match(/\b(\d+) W\b/)?.[1], 'W');
      break;
    case 'terminals':
      add('csa', 'Cross-section', r.rating?.match(/^\d+(?:\.\d+)? mm²$/)?.[0]);
      break;
  }
  return out;
}

function toProduct(r: RangeItem): Product {
  const brand = brandNames.get(r.brand) ?? r.brand;
  const brandShort = brand.replace(/ \(.*\)$/, '');
  const desc = r.desc ?? r.type ?? 'Product';
  const specs: Spec[] = [
    ...(r.type ? [{ key: 'type', label: 'Type', value: r.type }] : []),
    ...derivedSpecs(r),
    ...(r.series && r.series !== 'Range'
      ? [{ key: 'series', label: 'Series', value: r.series }]
      : []),
    ...(r.rating ? [{ key: 'rating', label: 'Rating / variant', value: r.rating }] : []),
    {
      key: 'unit',
      label: 'Sold as',
      value: r.pack > 1 ? `${r.unit ?? 'pack'} of ${r.pack}` : (r.unit ?? 'each'),
    },
  ];
  const description = [
    `${brand}${r.series && r.series !== 'Range' ? ` ${r.series}` : ''}: ${desc}.`,
    r.alt ? `Equivalents: ${r.alt}.` : '',
    r.notes ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  const price = r.price ?? 0;
  return {
    id: r.id.toLowerCase(),
    slug: slugify(`${r.id} ${brandShort} ${r.part ?? desc}`),
    brand: r.brand,
    series: r.series ?? '',
    mfrPartNo: r.part ?? 'Part no. to be confirmed',
    narvoltCode: r.id,
    title: `${brandShort} ${desc}`,
    description,
    categorySlug: r.cat,
    specs,
    price,
    priceBreaks: r.price ? [{ minQty: 1, price }] : [],
    stock: [
      { location: 'Warehouse', qty: 0 },
      { location: 'Supplier', qty: 0 },
    ],
    leadTimeDays: r.lead,
    images: r.image ? [r.image] : [],
    downloads: [],
    accessories: [],
    alternatives: [],
    verified: r.status === 'Verified',
    popularity: r.priority === 'Core - hold stock' ? 1 : 0,
    priceOnRequest: r.price == null,
    unit: r.unit ?? 'each',
    packQty: r.pack,
    hasPartNo: Boolean(r.part),
    lineId: r.id,
  };
}

export function rangeProducts(): Product[] {
  return data.items.map(toProduct);
}

/** Brands that appear in the range but have no brand page entry yet. */
export function rangeBrands(): Pick<Brand, 'slug' | 'name'>[] {
  return data.brands;
}
