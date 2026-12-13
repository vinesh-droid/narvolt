/** Separators ignored when matching part numbers: spaces, dashes, dots, slashes. */
const SEPARATORS = /[\s\-./]/g;

/** "s201-c16" → "S201C16" */
export function normalisePart(s: string): string {
  return s.toUpperCase().replace(SEPARATORS, '');
}

/** Does this look like a part number rather than words? (has a digit, few spaces) */
export function looksLikePart(q: string): boolean {
  return /\d/.test(q) && q.trim().split(/\s+/).length <= 2;
}

export interface Segment {
  text: string;
  match: boolean;
}

/**
 * Splits `display` into matched / unmatched segments for highlighting,
 * matching the normalised query against the normalised part number.
 * "S201-C16" with query "201c" → ["S", "201-C"*, "16"]
 */
export function highlightPart(display: string, query: string): Segment[] {
  const q = normalisePart(query);
  if (!q) return [{ text: display, match: false }];
  // Map each kept character back to its index in the original string.
  const map: number[] = [];
  let norm = '';
  for (let i = 0; i < display.length; i++) {
    const ch = display[i]!;
    if (!/[\s\-./]/.test(ch)) {
      map.push(i);
      norm += ch.toUpperCase();
    }
  }
  const at = norm.indexOf(q);
  if (at < 0) return [{ text: display, match: false }];
  const start = map[at]!;
  const end = map[at + q.length - 1]! + 1;
  return [
    { text: display.slice(0, start), match: false },
    { text: display.slice(start, end), match: true },
    { text: display.slice(end), match: false },
  ].filter((s) => s.text.length > 0);
}

/** True when the query only matched because separators were ignored, e.g. "S201C16" → "S201-C16". */
export function matchedWithoutSeparators(display: string, query: string): boolean {
  const literal = display.toUpperCase().includes(query.trim().toUpperCase());
  return !literal && normalisePart(display).includes(normalisePart(query));
}
