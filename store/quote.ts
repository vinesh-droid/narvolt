'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { QuoteLine } from '@/types/commerce';

interface QuoteState {
  lines: QuoteLine[];
  add: (line: QuoteLine) => void;
  addMany: (lines: QuoteLine[]) => void;
  remove: (index: number) => void;
  clear: () => void;
}

export const useQuote = create<QuoteState>()(
  persist(
    (set) => ({
      lines: [],
      add: (line) => set((s) => ({ lines: [...s.lines, line] })),
      addMany: (lines) => set((s) => ({ lines: [...s.lines, ...lines] })),
      remove: (index) => set((s) => ({ lines: s.lines.filter((_, i) => i !== index) })),
      clear: () => set({ lines: [] }),
    }),
    { name: 'narvolt-quote' },
  ),
);
