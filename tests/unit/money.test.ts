import { describe, expect, it } from 'vitest';
import { formatAUD, gstOn, orderTotals } from '@/lib/money';
import { breakLabels, unitPrice } from '@/lib/pricing';

describe('money', () => {
  it('formats AUD with thousands separators', () => {
    expect(formatAUD(123450)).toBe('$1,234.50');
    expect(formatAUD(5)).toBe('$0.05');
  });

  it('calculates GST at 10% rounded to the cent', () => {
    expect(gstOn(1000)).toBe(100);
    expect(gstOn(1895)).toBe(190); // 189.5 → 190
  });

  it('adds GST on goods and delivery', () => {
    expect(orderTotals(10000, 1500)).toEqual({
      subtotal: 10000,
      delivery: 1500,
      gst: 1150,
      total: 12650,
    });
  });
});

describe('pricing', () => {
  const p = {
    price: 1000,
    priceBreaks: [
      { minQty: 1, price: 1000 },
      { minQty: 10, price: 950 },
      { minQty: 50, price: 900 },
    ],
  };

  it('picks the right quantity break', () => {
    expect(unitPrice(p, 1)).toBe(1000);
    expect(unitPrice(p, 9)).toBe(1000);
    expect(unitPrice(p, 10)).toBe(950);
    expect(unitPrice(p, 50)).toBe(900);
  });

  it('labels the break bands', () => {
    expect(breakLabels(p).map((b) => b.label)).toEqual(['1–9', '10–49', '50+']);
  });
});
