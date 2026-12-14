'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Product } from '@/types/catalog';
import { QtyStepper } from '@/components/ui/QtyStepper';
import { AddToQuoteButton } from '@/components/cart/AddToQuoteButton';
import { leadTimeText } from '@/lib/stock';
import { site } from '@/lib/site';

/** Buy box for "Price on request" products: quantity + add to quote list. */
export function QuoteCard({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const sold =
    product.packQty && product.packQty > 1
      ? `${product.unit ?? 'pack'} of ${product.packQty}`
      : (product.unit ?? 'each');
  return (
    <div className="card p-5 sm:p-6">
      <p className="font-display text-[28px] font-bold tracking-[-0.8px]">Price on request</p>
      <p className="mt-1 text-sm text-steel">
        Sold {sold === 'each' ? 'each' : `per ${sold}`}. Add it to your quote list and we&apos;ll
        come back with trade pricing and lead time.
      </p>

      <dl className="mt-4 space-y-2 rounded-ctl bg-paper p-3 text-sm">
        <div className="flex justify-between gap-3">
          <dt>Availability</dt>
          <dd className="font-semibold">{product.popularity ? 'Stocked line' : 'Order in'}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Lead time</dt>
          <dd className="price font-semibold">{leadTimeText(product)} days</dd>
        </div>
      </dl>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <QtyStepper value={qty} onChange={setQty} label={`Quantity of ${product.title}`} />
      </div>
      <div className="mt-4 grid gap-2">
        <AddToQuoteButton
          productId={product.id}
          title={product.title}
          qty={qty}
          size="lg"
          variant="primary"
          label="Add to quote list"
        />
        <Link
          href="/contact?topic=quote"
          className="text-center text-sm font-semibold text-steel underline underline-offset-4 hover:text-ink"
        >
          Request the quote now
        </Link>
      </div>
      <p className="mt-3 text-xs text-steel">
        Or call {site.phone} and quote {product.narvoltCode}.
      </p>
    </div>
  );
}
