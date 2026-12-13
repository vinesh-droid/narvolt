const WEIGHTS = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19];

/** Strips spaces and returns the 11 digits, or null if it isn't 11 digits. */
export function cleanAbn(input: string): string | null {
  const digits = input.replace(/\s+/g, '');
  return /^\d{11}$/.test(digits) ? digits : null;
}

/**
 * Australian Business Number check (ATO algorithm):
 * subtract 1 from the first digit, multiply each digit by its weight,
 * and the sum must divide evenly by 89.
 */
export function isValidAbn(input: string): boolean {
  const abn = cleanAbn(input);
  if (!abn) return false;
  const digits = abn.split('').map(Number);
  digits[0] = digits[0]! - 1;
  const sum = digits.reduce((s, d, i) => s + d * WEIGHTS[i]!, 0);
  return sum % 89 === 0;
}

/** "51824753556" → "51 824 753 556" */
export function formatAbn(input: string): string {
  const abn = cleanAbn(input);
  return abn ? `${abn.slice(0, 2)} ${abn.slice(2, 5)} ${abn.slice(5, 8)} ${abn.slice(8)}` : input;
}
