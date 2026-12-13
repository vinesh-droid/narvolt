import type { Cents } from './catalog';

export interface CartLine {
  productId: string;
  qty: number;
}

export interface QuoteLine {
  /** Matched product, if any. */
  productId?: string;
  /** What the customer typed, for unmatched parts. */
  partText?: string;
  qty: number;
}

export type OrderStatus = 'Processing' | 'Dispatched' | 'Delivered' | 'Backordered';

export interface Order {
  number: string;
  date: string; // ISO
  po: string;
  status: OrderStatus;
  total: Cents; // inc GST
  lines: CartLine[];
}

export interface JobList {
  id: string;
  name: string;
  lines: CartLine[];
}

export interface Quote {
  number: string;
  date: string;
  status: 'Open' | 'Accepted' | 'Expired';
  total: Cents;
}
