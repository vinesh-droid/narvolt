import type { Cents } from '@/types/catalog';

export const GST_RATE = 0.1;

const aud = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' });

/** 123450 → "$1,234.50" */
export function formatAUD(cents: Cents): string {
  return aud.format(cents / 100);
}

/** GST on an ex-GST amount, rounded to the nearest cent. */
export function gstOn(exGst: Cents): Cents {
  return Math.round(exGst * GST_RATE);
}

export interface Totals {
  subtotal: Cents;
  delivery: Cents;
  gst: Cents;
  total: Cents;
}

/** Order totals: GST is charged on goods + delivery. All inputs ex GST. */
export function orderTotals(subtotal: Cents, delivery: Cents = 0): Totals {
  const gst = gstOn(subtotal + delivery);
  return { subtotal, delivery, gst, total: subtotal + delivery + gst };
}
