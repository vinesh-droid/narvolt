import clsx from 'clsx';
import { categoryIcon } from '@/lib/category-icons';
import type { Product } from '@/types/catalog';

/**
 * The product's first photo, or a clean category icon until photos are added.
 * Photos are plain URLs in product.images (data/products.ts).
 */
export function ProductImage({
  product,
  className,
  iconSize = 44,
}: {
  product: Pick<Product, 'images' | 'title' | 'categorySlug'>;
  className?: string;
  iconSize?: number;
}) {
  const src = product.images[0];
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={product.title}
        loading="lazy"
        className={clsx('bg-white object-contain', className)}
      />
    );
  }
  const Icon = categoryIcon(product.categorySlug);
  return (
    <div
      className={clsx(
        'flex items-center justify-center bg-gradient-to-br from-brand-soft to-white text-brand/70',
        className,
      )}
      aria-hidden="true"
    >
      <Icon size={iconSize} strokeWidth={1.5} />
    </div>
  );
}
