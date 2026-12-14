'use client';
import clsx from 'clsx';
import { useState } from 'react';
import { FileText } from 'lucide-react';
import type { Product } from '@/types/catalog';
import { QtyStepper } from '@/components/ui/QtyStepper';
import { AddToCartButton } from '@/components/cart/AddToCartButton';
import { Button } from '@/components/ui/Button';
import { StockPill } from '@/components/ui/StockPill';
import { breakLabels, lineTotal, unitPrice } from '@/lib/pricing';
import { formatAUD, gstOn } from '@/lib/money';
import { leadTimeText, stockAt } from '@/lib/stock';
import { site } from '@/lib/site';
import { useQuote } from '@/store/quote';
import { useUi } from '@/store/ui';

export function PriceCard({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const [quoted, setQuoted] = useState(false);
  const addQuote = useQuote((s) => s.add);
  const say = useUi((s) => s.say);
  const unit = unitPrice(product, qty);
  const breaks = breakLabels(product);
  const activeBreak = [...product.priceBreaks]
    .sort((a, z) => z.minQty - a.minQty)
    .find((b) => qty >= b.minQty)?.minQty;
  const stMarys = stockAt(product, 'Warehouse');
  const supplier = stockAt(product, 'Supplier');

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p>
            <span className="price font-display text-[34px] font-bold tracking-[-1px]">
              {formatAUD(unit + gstOn(unit))}
            </span>
            <span className="ml-1.5 text-sm text-steel">each inc GST</span>
          </p>
          <p className="price text-sm text-steel">{formatAUD(unit)} ex GST</p>
        </div>
        <StockPill product={product} />
      </div>

      <table className="mt-4 w-full text-sm">
        <caption className="sr-only">Quantity price breaks</caption>
        <thead>
          <tr className="text-left font-mono text-[11px] uppercase tracking-[1px] text-steel">
            <th scope="col" className="py-1.5 font-medium">
              Qty
            </th>
            <th scope="col" className="py-1.5 text-right font-medium">
              Unit price ex GST
            </th>
          </tr>
        </thead>
        <tbody>
          {breaks.map((b, i) => {
            const on =
              product.priceBreaks.slice().sort((a, z) => a.minQty - z.minQty)[i]?.minQty ===
              activeBreak;
            return (
              <tr
                key={b.label}
                className={clsx('border-t border-line', on && 'bg-row-hover font-semibold')}
              >
                <td className="price px-1 py-2">{b.label}</td>
                <td className="price px-1 py-2 text-right">{formatAUD(b.price)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <dl className="mt-4 space-y-2 rounded-ctl bg-paper p-3 text-sm">
        <div className="flex justify-between gap-3">
          <dt>Our warehouse</dt>
          <dd className={clsx('price font-semibold', stMarys > 0 ? 'text-ok' : 'text-steel')}>
            {stMarys > 0 ? `${stMarys} available` : 'None on hand'}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Supplier stock</dt>
          <dd className="price font-semibold">
            {supplier > 0 ? `${supplier} · ${leadTimeText(product)} days` : 'Order in'}
          </dd>
        </div>
      </dl>
      <p className="mt-2 text-xs text-steel">
        Order by {site.cutOff} for same-day dispatch of warehouse stock.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <QtyStepper
          value={qty}
          onChange={(n) => {
            setQty(n);
            say(`Quantity ${n}, ${formatAUD(lineTotal(product, n))} ex GST`);
          }}
          label={`Quantity of ${product.mfrPartNo}`}
        />
        <p className="price text-sm text-steel" aria-hidden="true">
          Line {formatAUD(lineTotal(product, qty))}
        </p>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <AddToCartButton productId={product.id} title={product.title} qty={qty} size="lg" />
        <Button
          variant="outline"
          size="lg"
          onClick={() => {
            addQuote({ productId: product.id, qty });
            setQuoted(true);
            say(`Added ${qty} × ${product.mfrPartNo} to quote list`);
          }}
        >
          <FileText size={16} aria-hidden="true" />
          {quoted ? 'In quote list' : 'Add to quote'}
        </Button>
      </div>
    </div>
  );
}
