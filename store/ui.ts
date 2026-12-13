'use client';
import { create } from 'zustand';

/** Short-lived UI state (not persisted). */
interface UiState {
  miniCartOpen: boolean;
  lastAdded: { productId: string; qty: number } | null;
  announce: string;
  openMiniCart: (productId: string, qty: number) => void;
  setMiniCartOpen: (open: boolean) => void;
  say: (message: string) => void;
}

export const useUi = create<UiState>((set) => ({
  miniCartOpen: false,
  lastAdded: null,
  announce: '',
  openMiniCart: (productId, qty) => set({ miniCartOpen: true, lastAdded: { productId, qty } }),
  setMiniCartOpen: (open) => set({ miniCartOpen: open }),
  say: (message) => set({ announce: message }),
}));
