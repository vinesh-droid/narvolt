import clsx from 'clsx';
import { formatAUD } from '@/lib/money';
import type { Cents } from '@/types/catalog';

export function Eyebrow({
  children,
  className,
  dark,
}: {
  children: React.ReactNode;
  className?: string;
  dark?: boolean;
}) {
  return <p className={clsx('eyebrow', dark && '!text-signal', className)}>{children}</p>;
}

export function PartNo({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={clsx('font-mono text-[13px] font-medium text-steel', className)}>
      {children}
    </span>
  );
}

export function Price({
  cents,
  className,
  suffix = true,
}: {
  cents: Cents;
  className?: string;
  suffix?: boolean;
}) {
  return (
    <span className={clsx('price font-semibold', className)}>
      {formatAUD(cents)}
      {suffix && <span className="ml-1 text-xs font-normal text-steel">ex GST</span>}
    </span>
  );
}

/** Price ex GST, or "Price on request" for range items that have no sell price yet. */
export function ProductPrice({
  product,
  className,
  suffix = true,
}: {
  product: { price: Cents; priceOnRequest?: boolean };
  className?: string;
  suffix?: boolean;
}) {
  if (product.priceOnRequest)
    return (
      <span
        className={clsx(
          'whitespace-nowrap text-[15px] font-semibold text-steel',
          className,
          '!text-[15px]',
        )}
      >
        Price on request
      </span>
    );
  return <Price cents={product.price} className={className} suffix={suffix} />;
}

/** The product's first photo, or the labelled placeholder until one is added. */
export function ProductThumb({
  product,
  label = 'Photo',
  className,
}: {
  product: { images: string[]; title: string };
  label?: string;
  className?: string;
}) {
  const src = product.images[0];
  if (!src) return <PhotoSlot label={label} className={className} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={product.title}
      loading="lazy"
      className={clsx('rounded-ctl border border-line bg-white object-contain p-1', className)}
    />
  );
}

/** Labelled slot where a manufacturer photo will go. */
export function PhotoSlot({
  label = 'Product photo',
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        'flex items-center justify-center rounded-ctl border border-dashed border-line bg-[repeating-linear-gradient(45deg,#f1f5f9_0_8px,#f8fafc_8px_16px)] text-center font-mono text-[11px] uppercase tracking-[1px] text-steel',
        className,
      )}
    >
      <span className="px-2">{label}</span>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={clsx('animate-pulse rounded-ctl bg-line/70', className)} />
  );
}
