import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { ResultsTable } from '@/components/category/ResultsTable';
import { PhotoSlot } from '@/components/ui/bits';
import { allBrands, categoryHref, getBrand, productsByBrand } from '@/lib/catalog';

type Props = { params: Promise<{ brand: string }> };

export function generateStaticParams() {
  return allBrands().map((b) => ({ brand: b.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const brand = getBrand((await params).brand);
  return brand ? { title: `${brand.name} parts`, description: brand.intro } : {};
}

export default async function BrandPage({ params }: Props) {
  const brand = getBrand((await params).brand);
  if (!brand) notFound();
  const products = productsByBrand(brand.slug)
    .sort((a, z) => (z.popularity ?? 0) - (a.popularity ?? 0))
    .slice(0, 10);
  const brandNames = Object.fromEntries(allBrands().map((b) => [b.slug, b.name]));

  return (
    <div className="container-nv pb-24 pt-6">
      <Breadcrumbs
        items={[
          { name: 'Home', href: '/' },
          { name: 'Brands', href: '/brands' },
          { name: brand.name, href: `/brands/${brand.slug}` },
        ]}
      />
      <div className="mt-6 flex flex-wrap items-center gap-6">
        <PhotoSlot label={`${brand.name} logo`} className="h-24 w-48 bg-white" />
        <div className="max-w-[680px]">
          <h1 className="text-[36px] tracking-[-1px] sm:text-[44px]">{brand.name}</h1>
          <p className="mt-1 text-lg text-steel">{brand.intro}</p>
        </div>
      </div>

      {brand.ranges.length > 0 && (
        <section className="mt-12" aria-labelledby="ranges">
          <h2 id="ranges" className="text-2xl tracking-[-0.5px]">
            Ranges
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {brand.ranges.map((r) => (
              <Link
                key={r.name}
                href={`${categoryHref(r.categorySlug)}?brand=${brand.slug}`}
                className="card card-lift group p-5"
              >
                <h3 className="text-lg tracking-[-0.3px] group-hover:text-eyebrow">{r.name}</h3>
                <p className="mt-1 text-[15px] text-steel">{r.desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold">
                  Shop range <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mt-12" aria-labelledby="popular">
        <h2 id="popular" className="text-2xl tracking-[-0.5px]">
          Popular {brand.name} parts
        </h2>
        {products.length ? (
          <div className="mt-4">
            <ResultsTable products={products} columns={[]} brandNames={brandNames} />
          </div>
        ) : (
          <p className="mt-2 text-steel">
            We&apos;re adding this range online.{' '}
            <Link href="/contact" className="link">
              Ask us for a price
            </Link>
            .
          </p>
        )}
      </section>
    </div>
  );
}
