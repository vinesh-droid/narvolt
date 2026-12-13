import { describe, expect, it } from 'vitest';
import { applyFilters, facetOptions, parseFilters, toQuery, toggleValue } from '@/lib/filters';
import { getCategory, productsInCategory } from '@/lib/catalog';

const mcb = getCategory('mcb')!;
const all = productsInCategory('mcb');

describe('filters', () => {
  it('reads filters from the URL', () => {
    const s = parseFilters({ brand: 'abb', poles: '1P,3P', stock: '1', sort: 'price-asc' }, mcb);
    expect(s.values).toEqual({ brand: ['abb'], poles: ['1P', '3P'] });
    expect(s.inStock).toBe(true);
    expect(s.sort).toBe('price-asc');
  });

  it('ignores unknown keys and bad sort values', () => {
    const s = parseFilters({ colour: 'red', sort: 'nope' }, mcb);
    expect(s.values).toEqual({});
    expect(s.sort).toBe('relevance');
  });

  it('filters by brand and spec', () => {
    const s = parseFilters({ brand: 'abb', poles: '3P' }, mcb);
    const r = applyFilters(all, s);
    expect(r.length).toBeGreaterThan(0);
    expect(
      r.every(
        (p) => p.brand === 'abb' && p.specs.some((x) => x.key === 'poles' && x.value === '3P'),
      ),
    ).toBe(true);
  });

  it('counts facet options using the other filters', () => {
    const s = parseFilters({ brand: 'abb' }, mcb);
    const poles = facetOptions(all, s, 'poles');
    const total = poles.reduce((n, o) => n + o.count, 0);
    expect(total).toBe(all.filter((p) => p.brand === 'abb').length);
  });

  it('round-trips through the query string', () => {
    const s = toggleValue(parseFilters({}, mcb), 'curve', 'C');
    expect(toQuery(s)).toBe('?curve=C');
    expect(toQuery(toggleValue(s, 'curve', 'C'))).toBe('');
  });
});
