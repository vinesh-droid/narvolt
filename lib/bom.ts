import type { Product } from '@/types/catalog';
import { allProducts } from './catalog';
import { normalisePart } from './part-number';
import { searchProducts } from './search';

export interface BomRow {
  /** 1-based row number as the customer sees it. */
  line: number;
  /** What the customer entered for the part. */
  part: string;
  qty: number;
  /** Set when the quantity could not be read; defaults to 1. */
  qtyInvalid?: boolean;
}

export interface MatchedRow extends BomRow {
  product?: Product;
  /** Closest part when there is no exact match. */
  suggestion?: Product;
  /** Exact match on a "Price on request" range item: goes to the quote list. */
  quoteOnly?: Product;
}

const HEADER = /^(part|mfr|manufacturer|item|sku|code)/i;

function toQty(raw: string | undefined): { qty: number; invalid: boolean } {
  if (raw === undefined || raw.trim() === '') return { qty: 1, invalid: false };
  const n = Number(raw.trim().replace(/[^\d.]/g, ''));
  if (!Number.isFinite(n) || n <= 0) return { qty: 1, invalid: true };
  return { qty: Math.round(n), invalid: false };
}

/**
 * Pasted text, one line per part. Accepts "part, qty", "part<TAB>qty",
 * "part; qty" or "part qty" (last word is the quantity if it is a number).
 */
export function parsePasted(text: string): BomRow[] {
  const rows: BomRow[] = [];
  text.split(/\r?\n/).forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line) return;
    let part: string;
    let qtyRaw: string | undefined;
    const split = line.split(/[,;\t]/);
    if (split.length > 1) {
      part = split[0]!.trim();
      qtyRaw = split[1];
    } else {
      const m = line.match(/^(.*\S)\s+(\d+)$/);
      part = m ? m[1]! : line;
      qtyRaw = m ? m[2] : undefined;
    }
    if (!part || (rows.length === 0 && HEADER.test(part) && /qty|quantity/i.test(line))) return;
    const { qty, invalid } = toQty(qtyRaw);
    rows.push({ line: rows.length + 1, part, qty, qtyInvalid: invalid || undefined });
  });
  return rows;
}

/**
 * Rows from a CSV or spreadsheet. Uses a header row ("part number", "quantity")
 * when present, otherwise takes column A as part and column B as quantity.
 */
export function rowsFromTable(table: unknown[][]): BomRow[] {
  const cells = table.map((r) => r.map((c) => (c == null ? '' : String(c).trim())));
  let partCol = 0;
  let qtyCol = 1;
  let start = 0;
  const header = cells[0] ?? [];
  const p = header.findIndex((h) => /part/i.test(h));
  const q = header.findIndex((h) => /qty|quantity/i.test(h));
  if (p >= 0) {
    partCol = p;
    qtyCol = q >= 0 ? q : p + 1;
    start = 1;
  }
  const rows: BomRow[] = [];
  for (const r of cells.slice(start)) {
    const part = r[partCol] ?? '';
    if (!part) continue;
    const { qty, invalid } = toQty(r[qtyCol]);
    rows.push({ line: rows.length + 1, part, qty, qtyInvalid: invalid || undefined });
  }
  return rows;
}

let byPart: Map<string, Product> | null = null;

/** Exact match on normalised manufacturer part number or Narvolt code. */
export function matchRows(rows: BomRow[]): MatchedRow[] {
  if (!byPart) {
    byPart = new Map();
    for (const p of allProducts()) {
      if (p.hasPartNo !== false && !byPart.has(normalisePart(p.mfrPartNo)))
        byPart.set(normalisePart(p.mfrPartNo), p);
      byPart.set(normalisePart(p.narvoltCode), p);
    }
  }
  return rows.map((row) => {
    const product = byPart!.get(normalisePart(row.part));
    if (product?.priceOnRequest) return { ...row, quoteOnly: product };
    if (product) return { ...row, product };
    const best = searchProducts(row.part, { limit: 1 }).parts[0]?.product;
    return { ...row, suggestion: best };
  });
}

export const BOM_TEMPLATE = 'part number,quantity\nS201-C16,20\nLC1D09BD,4\nSDR-120-24,2\n';
