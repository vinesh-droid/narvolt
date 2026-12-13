import { describe, expect, it } from 'vitest';
import { highlightPart, matchedWithoutSeparators, normalisePart } from '@/lib/part-number';

describe('normalisePart', () => {
  it('uppercases and strips spaces, dashes, dots and slashes', () => {
    expect(normalisePart(' s201-c16 ')).toBe('S201C16');
    expect(normalisePart('4RC216/30')).toBe('4RC21630');
    expect(normalisePart('MS132-2.5')).toBe('MS13225');
    expect(normalisePart('MY2N-GS DC24')).toBe('MY2NGSDC24');
  });
});

describe('highlightPart', () => {
  it('highlights the matched segment across a dash', () => {
    expect(highlightPart('S201-C16', '201c')).toEqual([
      { text: 'S', match: false },
      { text: '201-C', match: true },
      { text: '16', match: false },
    ]);
  });
  it('returns the whole string unhighlighted when there is no match', () => {
    expect(highlightPart('LC1D09BD', 'zzz')).toEqual([{ text: 'LC1D09BD', match: false }]);
  });
});

describe('matchedWithoutSeparators', () => {
  it('detects matches that only work once dashes are ignored', () => {
    expect(matchedWithoutSeparators('S201-C16', 'S201C16')).toBe(true);
    expect(matchedWithoutSeparators('S201-C16', 'S201-C16')).toBe(false);
  });
});
