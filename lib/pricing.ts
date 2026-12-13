import type { Cents, Product } from '@/types/catalog';

/** Unit price for a quantity, using the best price break that applies. */
export function unitPrice(product: Pick<Product, 'price' | 'priceBreaks'>, qty: number): Cents {
  let price = product.price;
  for (const b of [...product.priceBreaks].sort((a, z) => a.minQty - z.minQty)) {
    if (qty >= b.minQty) price = b.price;
  }
  return price;
}

export function lineTotal(product: Pick<Product, 'price' | 'priceBreaks'>, qty: number): Cents {
  return unitPrice(product, qty) * qty;
}

/** Labels like "1–9", "10–49", "50+" for a price-break table. */
export function breakLabels(
  product: Pick<Product, 'priceBreaks'>,
): { label: string; price: Cents }[] {
  const sorted = [...product.priceBreaks].sort((a, z) => a.minQty - z.minQty);
  return sorted.map((b, i) => {
    const next = sorted[i + 1];
    return { label: next ? `${b.minQty}–${next.minQty - 1}` : `${b.minQty}+`, price: b.price };
  });
}
