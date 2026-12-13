import type { Product } from '@/types/catalog';

export type StockStatus = 'in-stock' | 'lead-time' | 'order-in';

export function stockAt(product: Product, location: 'St Marys warehouse' | 'Supplier'): number {
  return product.stock.find((s) => s.location === location)?.qty ?? 0;
}

export function stockStatus(product: Product): StockStatus {
  if (stockAt(product, 'St Marys warehouse') > 0) return 'in-stock';
  if (stockAt(product, 'Supplier') > 0) return 'lead-time';
  return 'order-in';
}

export function leadTimeText(product: Product): string {
  return product.leadTimeDays == null ? '[DAYS]' : String(product.leadTimeDays);
}

export function stockLabel(product: Product): string {
  const status = stockStatus(product);
  if (status === 'in-stock') return `${stockAt(product, 'St Marys warehouse')} in stock`;
  if (status === 'lead-time') return `Ships in ${leadTimeText(product)} days`;
  return 'Order in';
}
