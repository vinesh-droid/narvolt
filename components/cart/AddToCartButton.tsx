'use client';
import { Check, ShoppingCart } from 'lucide-react';
import clsx from 'clsx';
import { useEffect, useState } from 'react';
import { useCart } from '@/store/cart';
import { useUi } from '@/store/ui';
import { buttonClass } from '@/components/ui/Button';

interface Props {
  productId: string;
  title: string;
  qty?: number;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

/** Adds to cart, turns green for 2 s, opens the mini-cart and announces it. */
export function AddToCartButton({
  productId,
  title,
  qty = 1,
  size = 'md',
  label = 'Add to cart',
  className,
}: Props) {
  const add = useCart((s) => s.add);
  const openMiniCart = useUi((s) => s.openMiniCart);
  const say = useUi((s) => s.say);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 2000);
    return () => clearTimeout(t);
  }, [added]);

  return (
    <button
      type="button"
      onClick={() => {
        add(productId, qty);
        setAdded(true);
        say(`Added ${qty} × ${title} to cart`);
        openMiniCart(productId, qty);
      }}
      className={clsx(buttonClass('primary', size, className), added && '!bg-ok !text-white')}
      aria-label={added ? `Added ${title} to cart` : `${label}: ${title}`}
    >
      {added ? (
        <Check size={16} aria-hidden="true" />
      ) : (
        <ShoppingCart size={16} aria-hidden="true" />
      )}
      {added ? 'Added to cart' : label}
    </button>
  );
}
