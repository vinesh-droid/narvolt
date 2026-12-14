'use client';
import { Drawer } from '@/components/ui/Drawer';
import { LinkButton, Button } from '@/components/ui/Button';
import { PartNo, Price } from '@/components/ui/bits';
import { ProductImage } from '@/components/product/ProductImage';
import { getProductById, brandName } from '@/lib/catalog';
import { lineTotal } from '@/lib/pricing';
import { formatAUD } from '@/lib/money';
import { useCart } from '@/store/cart';
import { useUi } from '@/store/ui';
import { Check } from 'lucide-react';

export function MiniCartDrawer() {
  const open = useUi((s) => s.miniCartOpen);
  const setOpen = useUi((s) => s.setMiniCartOpen);
  const last = useUi((s) => s.lastAdded);
  const lines = useCart((s) => s.lines);

  const product = last ? getProductById(last.productId) : undefined;
  const subtotal = lines.reduce((sum, l) => {
    const p = getProductById(l.productId);
    return p ? sum + lineTotal(p, l.qty) : sum;
  }, 0);

  return (
    <Drawer open={open} onOpenChange={setOpen} title="Added to cart">
      <div className="flex h-full flex-col p-5">
        {product && last && (
          <div className="flex gap-4 rounded-card border border-line p-4">
            <ProductImage
              product={product}
              iconSize={30}
              className="h-20 w-20 shrink-0 rounded-ctl"
            />
            <div className="min-w-0">
              <p className="eyebrow">{brandName(product.brand)}</p>
              <p className="font-semibold leading-snug">{product.title}</p>
              <PartNo>{product.mfrPartNo}</PartNo>
              <p className="mt-1 text-sm text-steel">
                Qty {last.qty} · <Price cents={lineTotal(product, last.qty)} />
              </p>
            </div>
          </div>
        )}
        <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-ok">
          <Check size={16} aria-hidden="true" /> Added
        </p>
        <dl className="mt-6 space-y-2 border-t border-line pt-4 text-[15px]">
          <div className="flex justify-between">
            <dt className="text-steel">Cart</dt>
            <dd className="price">
              {lines.length} {lines.length === 1 ? 'line' : 'lines'}
            </dd>
          </div>
          <div className="flex justify-between font-semibold">
            <dt>Subtotal ex GST</dt>
            <dd className="price">{formatAUD(subtotal)}</dd>
          </div>
        </dl>
        <div className="mt-6 grid gap-2">
          <LinkButton href="/cart" size="lg" onClick={() => setOpen(false)}>
            View cart & checkout
          </LinkButton>
          <Button variant="outline" size="lg" onClick={() => setOpen(false)}>
            Keep shopping
          </Button>
        </div>
      </div>
    </Drawer>
  );
}
