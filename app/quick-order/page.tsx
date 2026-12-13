import type { Metadata } from 'next';
import { QuickOrder } from '@/components/quick-order/QuickOrder';

export const metadata: Metadata = {
  title: 'Quick order & BOM upload',
  description:
    'Paste part numbers and quantities or upload a CSV or Excel BOM. See stock and price for every line and add them all to cart.',
};

type Props = { searchParams: Promise<{ lines?: string }> };

export default async function QuickOrderPage({ searchParams }: Props) {
  const { lines } = await searchParams;
  return (
    <div className="container-nv pb-24 pt-8">
      <p className="eyebrow">Quick order</p>
      <h1 className="mt-2 text-[36px] tracking-[-1px] sm:text-[44px]">Order by part number</h1>
      <p className="mt-2 max-w-[680px] text-lg text-steel">
        Paste a list or upload your BOM. We match every line, show stock and price, and you add the
        lot to cart in one go. Anything we can&apos;t match goes to a quote.
      </p>
      <QuickOrder initialLines={lines} />
    </div>
  );
}
