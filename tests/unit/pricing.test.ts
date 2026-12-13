import { describe, expect, it } from 'vitest';
import { allProducts } from '@/lib/catalog';
import { lineTotal, unitPrice } from '@/lib/pricing';

describe('seed price breaks', () => {
  it('never charge more per unit for a bigger quantity', () => {
    for (const p of allProducts()) {
      expect(unitPrice(p, 10)).toBeLessThanOrEqual(unitPrice(p, 1));
      expect(unitPrice(p, 50)).toBeLessThanOrEqual(unitPrice(p, 10));
    }
  });

  it('line total = unit price × qty', () => {
    const p = allProducts()[0]!;
    expect(lineTotal(p, 12)).toBe(unitPrice(p, 12) * 12);
  });
});
