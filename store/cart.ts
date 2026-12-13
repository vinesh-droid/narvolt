'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartLine } from '@/types/commerce';

interface CartState {
  lines: CartLine[];
  add: (productId: string, qty?: number) => void;
  addMany: (lines: CartLine[]) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

function merge(lines: CartLine[], productId: string, qty: number): CartLine[] {
  const existing = lines.find((l) => l.productId === productId);
  if (existing) {
    return lines.map((l) => (l.productId === productId ? { ...l, qty: l.qty + qty } : l));
  }
  return [...lines, { productId, qty }];
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (productId, qty = 1) =>
        set((s) => ({ lines: merge(s.lines, productId, Math.max(1, qty)) })),
      addMany: (add) =>
        set((s) => ({ lines: add.reduce((acc, l) => merge(acc, l.productId, l.qty), s.lines) })),
      setQty: (productId, qty) =>
        set((s) => ({
          lines:
            qty <= 0
              ? s.lines.filter((l) => l.productId !== productId)
              : s.lines.map((l) => (l.productId === productId ? { ...l, qty } : l)),
        })),
      remove: (productId) =>
        set((s) => ({ lines: s.lines.filter((l) => l.productId !== productId) })),
      clear: () => set({ lines: [] }),
    }),
    { name: 'narvolt-cart' },
  ),
);
