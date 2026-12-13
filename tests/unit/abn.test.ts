import { describe, expect, it } from 'vitest';
import { formatAbn, isValidAbn } from '@/lib/abn';

describe('ABN validation', () => {
  it('accepts a valid ABN with or without spaces', () => {
    expect(isValidAbn('51 824 753 556')).toBe(true);
    expect(isValidAbn('51824753556')).toBe(true);
  });

  it('rejects a wrong checksum', () => {
    expect(isValidAbn('51 824 753 557')).toBe(false);
  });

  it('rejects the wrong length or letters', () => {
    expect(isValidAbn('5182475355')).toBe(false);
    expect(isValidAbn('51824753556 1')).toBe(false);
    expect(isValidAbn('5182475355A')).toBe(false);
  });

  it('formats as 2-3-3-3', () => {
    expect(formatAbn('51824753556')).toBe('51 824 753 556');
  });
});
