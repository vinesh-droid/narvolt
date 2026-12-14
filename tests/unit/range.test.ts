import { describe, expect, it } from 'vitest';
import { allProducts, getCategory, getProductBySlug, specValue } from '@/lib/catalog';
import { matchRows } from '@/lib/bom';

describe('full product range', () => {
  const products = allProducts();
  const range = products.filter((p) => p.lineId);

  it('loads the master sourcing list', () => {
    expect(range.length).toBeGreaterThan(2800);
  });

  it('puts every product in a known category', () => {
    for (const p of products) expect(getCategory(p.categorySlug), p.id).toBeDefined();
  });

  it('gives every product a unique id and slug', () => {
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
    for (const p of products) expect(getProductBySlug(p.slug)).toBe(p);
  });

  it('marks unpriced lines as price on request', () => {
    expect(range.every((p) => p.priceOnRequest === (p.price === 0))).toBe(true);
  });

  it('reads MCB filter values from the rating text', () => {
    const p = range.find((x) => x.mfrPartNo === '5SY6216-7')!;
    expect(specValue(p, 'poles')).toBe('2P');
    expect(specValue(p, 'current')).toBe('16');
    expect(specValue(p, 'curve')).toBe('C');
  });

  it('sends a quick-order match on a price-on-request line to quote', () => {
    const [row] = matchRows([{ line: 1, part: '5SY6216-7', qty: 3 }]);
    expect(row!.product).toBeUndefined();
    expect(row!.quoteOnly?.mfrPartNo).toBe('5SY6216-7');
  });
});
