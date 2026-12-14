import Link from 'next/link';
import type { Product } from '@/types/catalog';
import { brandName } from '@/lib/catalog';
import { PartNo, ProductThumb, ProductPrice } from '@/components/ui/bits';
import { AddToQuoteButton } from '@/components/cart/AddToQuoteButton';
import { StockPill } from '@/components/ui/StockPill';
import { AddToCartButton } from '@/components/cart/AddToCartButton';

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="card card-lift relative flex flex-col p-4">
      <ProductThumb product={product} label="Product photo" className="aspect-[4/3] w-full" />
      <p className="eyebrow mt-4">{brandName(product.brand)}</p>
      <h3 className="mt-1 font-sans text-[15px] font-semibold leading-snug">
        <Link href={`/p/${product.slug}`} className="hover:text-eyebrow">
          {product.title}
        </Link>
      </h3>
      <PartNo className="mt-1">{product.mfrPartNo}</PartNo>
      <div className="mt-auto pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ProductPrice product={product} className="text-lg" />
          <StockPill product={product} />
        </div>
        {product.priceOnRequest ? (
          <AddToQuoteButton productId={product.id} title={product.title} className="mt-3 w-full" />
        ) : (
          <AddToCartButton productId={product.id} title={product.title} className="mt-3 w-full" />
        )}
      </div>
    </article>
  );
}
