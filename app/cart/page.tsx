import type { Metadata } from 'next';
import { Checkout } from '@/components/checkout/Checkout';

export const metadata: Metadata = { title: 'Cart & checkout', robots: { index: false } };

export default function CartPage() {
  return (
    <div className="container-nv pb-24 pt-8">
      <h1 className="text-[36px] tracking-[-1px]">Cart & checkout</h1>
      <Checkout />
    </div>
  );
}
