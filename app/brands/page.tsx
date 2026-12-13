import type { Metadata } from 'next';
import Link from 'next/link';
import { allBrands, productsByBrand } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Brands',
  description:
    'Genuine parts from ABB, Schneider Electric, Siemens, Phoenix Contact, Omron, Mean Well and more.',
};

export default function BrandsPage() {
  return (
    <div className="container-nv pb-24 pt-8">
      <p className="eyebrow">Genuine stock</p>
      <h1 className="mt-2 text-[36px] tracking-[-1px] sm:text-[44px]">Brands</h1>
      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {allBrands().map((b) => (
          <li key={b.slug}>
            <Link
              href={`/brands/${b.slug}`}
              className="card card-lift flex min-h-[120px] flex-col items-center justify-center p-4 text-center"
            >
              <span className="font-display text-xl font-bold tracking-[-0.5px]">{b.name}</span>
              <span className="mt-1 text-sm text-steel">
                {productsByBrand(b.slug).length} products
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
