'use client';
import Link from 'next/link';
import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { Product } from '@/types/catalog';
import { PartNo, ProductThumb, ProductPrice } from '@/components/ui/bits';
import { AddToQuoteButton } from '@/components/cart/AddToQuoteButton';
import { StockPill } from '@/components/ui/StockPill';
import { AddToCartButton } from '@/components/cart/AddToCartButton';
import { Button } from '@/components/ui/Button';
import { useUi } from '@/store/ui';

interface Props {
  products: Product[];
  columns: { key: string; label: string }[];
  brandNames: Record<string, string>;
}

const MAX_COMPARE = 4;

function spec(p: Product, key: string) {
  const s = p.specs.find((x) => x.key === key);
  return s ? `${s.value}${s.unit ? ` ${s.unit}` : ''}` : '—';
}

function QtyAdd({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  return (
    <div className="flex items-center justify-end gap-2">
      <input
        type="number"
        min={1}
        value={qty}
        onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
        aria-label={`Quantity for ${product.mfrPartNo}`}
        className="price min-h-tap w-16 rounded-ctl border border-line text-center"
      />
      {product.priceOnRequest ? (
        <AddToQuoteButton productId={product.id} title={product.title} qty={qty} label="Quote" />
      ) : (
        <AddToCartButton
          productId={product.id}
          title={product.title}
          qty={qty}
          label="Add"
          size="md"
        />
      )}
    </div>
  );
}

export function ResultsTable({ products, columns, brandNames }: Props) {
  const [compare, setCompare] = useState<string[]>([]);
  const say = useUi((s) => s.say);

  const toggle = (p: Product) => {
    setCompare((c) => {
      if (c.includes(p.id)) {
        say(`Removed ${p.mfrPartNo} from compare`);
        return c.filter((x) => x !== p.id);
      }
      if (c.length >= MAX_COMPARE) {
        say(`You can compare up to ${MAX_COMPARE} products`);
        return c;
      }
      say(`Added ${p.mfrPartNo} to compare`);
      return [...c, p.id];
    });
  };

  const compared = products.filter((p) => compare.includes(p.id));

  const CompareBox = ({ p }: { p: Product }) => (
    <label className="inline-flex min-h-tap cursor-pointer items-center gap-2 text-sm text-steel">
      <input
        type="checkbox"
        className="h-[18px] w-[18px] accent-[#0B1220]"
        checked={compare.includes(p.id)}
        disabled={!compare.includes(p.id) && compare.length >= MAX_COMPARE}
        onChange={() => toggle(p)}
      />
      Compare
    </label>
  );

  return (
    <>
      {/* Table: 640px and up */}
      <div className="card hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[820px] border-collapse text-[15px]">
          <thead>
            <tr className="border-b border-line text-left font-mono text-[11px] uppercase tracking-[1px] text-steel">
              <th scope="col" className="px-4 py-3 font-medium">
                Product
              </th>
              {columns.map((c) => (
                <th key={c.key} scope="col" className="px-3 py-3 font-medium">
                  {c.label}
                </th>
              ))}
              <th scope="col" className="px-3 py-3 font-medium">
                Stock
              </th>
              <th scope="col" className="px-3 py-3 text-right font-medium">
                Price ex GST
              </th>
              <th scope="col" className="px-4 py-3 text-right font-medium">
                <span className="sr-only">Quantity and add to cart</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr
                key={p.id}
                className="border-b border-line transition-colors duration-fast last:border-0 hover:bg-row-hover"
              >
                <td className="min-w-[320px] px-4 py-3">
                  <div className="flex items-center gap-3">
                    <ProductThumb product={p} className="h-14 w-14 shrink-0 !text-[9px]" />
                    <div className="min-w-0">
                      <Link
                        href={`/p/${p.slug}`}
                        className="font-semibold leading-snug hover:text-eyebrow"
                      >
                        {p.title}
                      </Link>
                      <div className="flex flex-wrap items-center gap-x-3">
                        <PartNo>{p.mfrPartNo}</PartNo>
                        <span className="text-xs text-steel">{brandNames[p.brand]}</span>
                        <CompareBox p={p} />
                      </div>
                    </div>
                  </div>
                </td>
                {columns.map((c) => (
                  <td key={c.key} className="price whitespace-nowrap px-3 py-3">
                    {spec(p, c.key)}
                  </td>
                ))}
                <td className="px-3 py-3">
                  <StockPill product={p} />
                </td>
                <td className="px-3 py-3 text-right">
                  <ProductPrice product={p} suffix={false} />
                </td>
                <td className="px-4 py-3">
                  <QtyAdd product={p} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cards: under 640px */}
      <ul className="space-y-3 sm:hidden">
        {products.map((p) => (
          <li key={p.id} className="card p-4">
            <p className="eyebrow">{brandNames[p.brand]}</p>
            <Link href={`/p/${p.slug}`} className="mt-1 block font-semibold leading-snug">
              {p.title}
            </Link>
            <PartNo>{p.mfrPartNo}</PartNo>
            {columns.length > 0 && (
              <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                {columns.map((c) => (
                  <div key={c.key} className="flex gap-1 whitespace-nowrap">
                    <dt className="text-steel">{c.label}:</dt>
                    <dd className="font-medium">{spec(p, c.key)}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-3 flex items-center justify-between gap-2">
              <ProductPrice product={p} className="text-lg" />
              <StockPill product={p} />
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <CompareBox p={p} />
              <QtyAdd product={p} />
            </div>
          </li>
        ))}
      </ul>

      {/* Sticky compare bar */}
      {compared.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-ink text-white shadow-2xl">
          <div className="container-nv flex flex-wrap items-center gap-3 py-3">
            <p className="text-sm font-semibold">
              Compare {compared.length}/{MAX_COMPARE}
            </p>
            <ul className="flex flex-1 flex-wrap gap-2">
              {compared.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => toggle(p)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/20 px-3 font-mono text-[13px] hover:border-signal"
                    aria-label={`Remove ${p.mfrPartNo} from compare`}
                  >
                    {p.mfrPartNo} <X size={14} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <Dialog.Root>
              <Dialog.Trigger asChild>
                <Button disabled={compared.length < 2}>Compare now</Button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="nv-fade fixed inset-0 z-50 bg-[var(--scrim)]" />
                <Dialog.Content
                  aria-describedby={undefined}
                  className="nv-drop fixed left-1/2 top-1/2 z-50 max-h-[85dvh] w-[min(960px,calc(100vw-24px))] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-panel bg-white p-6"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <Dialog.Title className="text-2xl tracking-[-0.5px]">
                      Compare products
                    </Dialog.Title>
                    <Dialog.Close
                      aria-label="Close"
                      className="flex min-h-tap min-w-tap items-center justify-center rounded-ctl hover:bg-ink/5"
                    >
                      <X size={20} aria-hidden="true" />
                    </Dialog.Close>
                  </div>
                  <table className="w-full text-sm">
                    <thead>
                      <tr>
                        <td />
                        {compared.map((p) => (
                          <th key={p.id} scope="col" className="p-2 text-left align-top">
                            <span className="font-semibold">{p.title}</span>
                            <br />
                            <PartNo>{p.mfrPartNo}</PartNo>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t border-line">
                        <th scope="row" className="p-2 text-left font-medium text-steel">
                          Brand
                        </th>
                        {compared.map((p) => (
                          <td key={p.id} className="p-2">
                            {brandNames[p.brand]}
                          </td>
                        ))}
                      </tr>
                      {[...new Set(compared.flatMap((p) => p.specs.map((s) => s.key)))].map(
                        (key) => (
                          <tr key={key} className="border-t border-line">
                            <th scope="row" className="p-2 text-left font-medium text-steel">
                              {compared.flatMap((p) => p.specs).find((s) => s.key === key)?.label}
                            </th>
                            {compared.map((p) => (
                              <td key={p.id} className="p-2">
                                {spec(p, key)}
                              </td>
                            ))}
                          </tr>
                        ),
                      )}
                      <tr className="border-t border-line">
                        <th scope="row" className="p-2 text-left font-medium text-steel">
                          Price ex GST
                        </th>
                        {compared.map((p) => (
                          <td key={p.id} className="p-2">
                            <ProductPrice product={p} suffix={false} />
                          </td>
                        ))}
                      </tr>
                      <tr className="border-t border-line">
                        <th scope="row" className="p-2 text-left font-medium text-steel">
                          Stock
                        </th>
                        {compared.map((p) => (
                          <td key={p.id} className="p-2">
                            <StockPill product={p} />
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </div>
        </div>
      )}
    </>
  );
}
