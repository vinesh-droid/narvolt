'use client';
import { ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { useCart } from '@/store/cart';
import { useHydrated } from '@/lib/use-hydrated';

export function CartButton() {
  const count = useCart((s) => s.lines.length);
  const ready = useHydrated();
  const n = ready ? count : 0;
  return (
    <Link
      href="/cart"
      className="relative inline-flex min-h-tap items-center gap-2 rounded-ctl bg-brand px-4 text-[15px] font-semibold text-white hover:bg-brand-dark"
      aria-label={`Cart, ${n} ${n === 1 ? 'line' : 'lines'}`}
    >
      <ShoppingCart size={20} aria-hidden="true" />
      <span className="hidden sm:inline">Cart</span>
      <span
        aria-hidden="true"
        className="price inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-signal px-1.5 text-xs font-bold text-ink"
      >
        {n}
      </span>
    </Link>
  );
}
