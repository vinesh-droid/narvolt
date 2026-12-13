import { describe, expect, it } from 'vitest';
import { matchRows, parsePasted, rowsFromTable } from '@/lib/bom';

describe('parsePasted', () => {
  it('reads comma, tab, semicolon and space separated lines', () => {
    const rows = parsePasted(
      'S201-C16, 20\nLC1D09BD\t4\nSDR-120-24; 2\n3RV2011-1EA10 6\n\nA9F74116',
    );
    expect(rows.map((r) => [r.part, r.qty])).toEqual([
      ['S201-C16', 20],
      ['LC1D09BD', 4],
      ['SDR-120-24', 2],
      ['3RV2011-1EA10', 6],
      ['A9F74116', 1],
    ]);
  });

  it('skips a header line', () => {
    expect(parsePasted('Part number, Qty\nS201-C16, 2')).toHaveLength(1);
  });

  it('flags a quantity it cannot read', () => {
    const [row] = parsePasted('S201-C16, lots');
    expect(row).toMatchObject({ qty: 1, qtyInvalid: true });
  });

  it('keeps part numbers that contain spaces', () => {
    expect(parsePasted('MY2N-GS DC24, 10')[0]).toMatchObject({ part: 'MY2N-GS DC24', qty: 10 });
  });
});

describe('rowsFromTable', () => {
  it('finds part and quantity columns by header', () => {
    const rows = rowsFromTable([
      ['Item', 'Qty', 'Part number'],
      ['1', '5', 'S201-C16'],
      ['2', '', 'LC1D09BD'],
    ]);
    expect(rows.map((r) => [r.part, r.qty])).toEqual([
      ['S201-C16', 5],
      ['LC1D09BD', 1],
    ]);
  });

  it('falls back to columns A and B', () => {
    expect(rowsFromTable([['S201-C16', 3]])[0]).toMatchObject({ part: 'S201-C16', qty: 3 });
  });
});

describe('matchRows', () => {
  it('matches without dashes or case and flags unknown parts', () => {
    const [a, b] = matchRows(parsePasted('s201c16, 2\nXYZ-999, 1'));
    expect(a?.product?.mfrPartNo).toBe('S201-C16');
    expect(b?.product).toBeUndefined();
  });
});
