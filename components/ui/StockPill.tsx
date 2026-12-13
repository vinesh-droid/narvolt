import clsx from 'clsx';
import type { Product } from '@/types/catalog';
import { stockLabel, stockStatus, type StockStatus } from '@/lib/stock';

const styles: Record<StockStatus | 'error', string> = {
  'in-stock': 'bg-ok-bg text-ok',
  'lead-time': 'bg-lead-bg text-lead',
  'order-in': 'bg-order-bg text-order',
  error: 'bg-err-bg text-err',
};

export function Pill({
  tone,
  children,
  className,
}: {
  tone: StockStatus | 'error';
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold',
        styles[tone],
        className,
      )}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

export function StockPill({ product, className }: { product: Product; className?: string }) {
  return (
    <Pill tone={stockStatus(product)} className={className}>
      {stockLabel(product)}
    </Pill>
  );
}
