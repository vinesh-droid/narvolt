'use client';
import type { CartLine } from '@/types/commerce';
import { useCart } from '@/store/cart';
import { useUi } from '@/store/ui';
import { Button } from '@/components/ui/Button';

/** Adds a set of lines (reorder, job list) to the cart. */
export function AddLinesButton({
  lines,
  label,
  variant = 'outline',
}: {
  lines: CartLine[];
  label: string;
  variant?: 'outline' | 'primary';
}) {
  const addMany = useCart((s) => s.addMany);
  const openMiniCart = useUi((s) => s.openMiniCart);
  const say = useUi((s) => s.say);
  return (
    <Button
      size="sm"
      variant={variant}
      onClick={() => {
        addMany(lines);
        say(`Added ${lines.length} lines to cart`);
        if (lines[0]) openMiniCart(lines[0].productId, lines[0].qty);
      }}
    >
      {label}
    </Button>
  );
}
