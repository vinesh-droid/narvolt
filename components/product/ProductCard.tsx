import Link from 'next/link';
import type { Product } from '@/types/catalog';
import { brandName } from '@/lib/catalog';
import { formatAUD, gstOn } from '@/lib/money';
import { StockPill } from '@/components/ui/StockPill';
import { AddToCartButton } from '@/components/cart/AddToCartButton';
import { ProductImage } from './ProductImage';

/** Shop-style product tile: photo, brand | part no, name, price inc GST (ex GST below), add to cart. */
export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="card card-lift group relative flex flex-col overflow-hidden bg-white">
      <Link href={`/p/${product.slug}`} tabIndex={-1} aria-hidden="true" className="block p-3">
        <ProductImage product={product} className="aspect-square w-full rounded-ctl" />
      </Link>
      <div className="flex flex-1 flex-col px-4 pb-4">
        <p className="font-mono text-[12px] font-medium text-steel">
          {brandName(product.brand)} | {product.mfrPartNo}
        </p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.6em] font-sans text-[15px] font-semibold leading-snug">
          <Link href={`/p/${product.slug}`} className="hover:text-brand">
            {product.title}
          </Link>
        </h3>
        <div className="mt-auto pt-3">
          <p className="price text-[22px] font-bold leading-none text-ink">
            {formatAUD(product.price + gstOn(product.price))}
            <span className="ml-1 text-xs font-medium text-steel">inc GST</span>
          </p>
          <p className="price mt-1 text-[13px] text-steel">{formatAUD(product.price)} ex GST</p>
          <StockPill product={product} className="mt-2" />
          <AddToCartButton productId={product.id} title={product.title} className="mt-3 w-full" />
        </div>
      </div>
    </article>
  );
}
