import { describe, expect, it } from 'vitest';
import { searchProducts } from '@/lib/search';

describe('searchProducts', () => {
  it('finds a part number typed without the dash', () => {
    const r = searchProducts('s201c16');
    expect(r.parts[0]?.product.mfrPartNo).toBe('S201-C16');
    expect(r.parts[0]?.match).toBe('prefix');
  });

  it('ranks prefix matches before contains matches', () => {
    const r = searchProducts('LC1D09');
    expect(r.parts.slice(0, 2).every((h) => h.match === 'prefix')).toBe(true);
    expect(r.parts[0]?.product.mfrPartNo.startsWith('LC1D09')).toBe(true);
  });

  it('matches words across title and specs', () => {
    const r = searchProducts('RCBO 30mA');
    expect(r.parts.length).toBeGreaterThan(0);
    expect(r.parts.every((h) => h.product.categorySlug === 'rcbo-rcd')).toBe(true);
  });

  it('suggests a part when the query has a typo', () => {
    const r = searchProducts('SDR-12O-24'); // letter O instead of zero
    expect(r.didYouMean).toBeDefined();
  });

  it('returns brands and categories', () => {
    expect(searchProducts('omron').brands[0]?.slug).toBe('omron');
    expect(searchProducts('contactor').categories.some((c) => c.slug === 'contactors')).toBe(true);
  });

  it('returns nothing for an empty query', () => {
    expect(searchProducts('  ').parts).toEqual([]);
  });
});
