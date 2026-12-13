'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Keeps the pasted quick-order text between visits. */
interface QuickOrderState {
  text: string;
  setText: (text: string) => void;
}

export const useQuickOrder = create<QuickOrderState>()(
  persist((set) => ({ text: '', setText: (text) => set({ text }) }), {
    name: 'narvolt-quick-order',
  }),
);
