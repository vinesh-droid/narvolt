'use client';
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { useCart } from '@/store/cart';
import { useUi } from '@/store/ui';
import { brandName, getProductById } from '@/lib/catalog';
import { lineTotal, unitPrice } from '@/lib/pricing';
import { formatAUD } from '@/lib/money';
import { PartNo } from '@/components/ui/bits';
import { ProductImage } from '@/components/product/ProductImage';
import { QtyStepper } from '@/components/ui/QtyStepper';
import { StockPill } from '@/components/ui/StockPill';

export function CartTable() {
  const lines = useCart((s) => s.lines);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const say = useUi((s) => s.say);

  return (
    <ul className="card divide-y divide-line" aria-label="Cart lines">
      {lines.map((l) => {
        const p = getProductById(l.productId);
        if (!p) return null;
        return (
          <li
            key={l.productId}
            className="grid gap-4 p-4 sm:grid-cols-[64px_1fr_auto_auto] sm:items-center"
          >
            <ProductImage
              product={p}
              iconSize={26}
              className="hidden h-16 w-16 rounded-ctl sm:flex"
            />
            <div className="min-w-0">
              <p className="eyebrow">{brandName(p.brand)}</p>
              <Link href={`/p/${p.slug}`} className="font-semibold leading-snug hover:text-eyebrow">
                {p.title}
              </Link>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <PartNo>{p.mfrPartNo}</PartNo>
                <StockPill product={p} />
              </div>
              <p className="price mt-1 text-sm text-steel">
                {formatAUD(unitPrice(p, l.qty))} each ex GST
              </p>
            </div>
            <div className="flex items-center gap-2">
              <QtyStepper
                value={l.qty}
                label={`Quantity of ${p.mfrPartNo}`}
                onChange={(n) => {
                  setQty(p.id, n);
                  say(`${p.mfrPartNo} quantity ${n}. Line ${formatAUD(lineTotal(p, n))} ex GST`);
                }}
              />
              <button
                type="button"
                onClick={() => {
                  remove(p.id);
                  say(`Removed ${p.mfrPartNo} from cart`);
                }}
                className="flex min-h-tap min-w-tap items-center justify-center rounded-ctl text-steel hover:bg-err-bg hover:text-err"
                aria-label={`Remove ${p.mfrPartNo}`}
              >
                <Trash2 size={18} aria-hidden="true" />
              </button>
            </div>
            <p className="price text-right text-lg font-semibold sm:min-w-[110px]">
              {formatAUD(lineTotal(p, l.qty))}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
