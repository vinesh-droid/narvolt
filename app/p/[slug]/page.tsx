import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Download as DownloadIcon } from 'lucide-react';
import { Breadcrumbs, breadcrumbJsonLd, type Crumb } from '@/components/layout/Breadcrumbs';
import { Gallery } from '@/components/product/Gallery';
import { PriceCard } from '@/components/product/PriceCard';
import { QuoteCard } from '@/components/product/QuoteCard';
import { InPageNav } from '@/components/product/InPageNav';
import { ProductCard } from '@/components/product/ProductCard';
import { CopyButton } from '@/components/ui/CopyButton';
import {
  allProducts,
  brandName,
  categoryHref,
  getCategory,
  getProductBySlug,
  getProductsByIds,
} from '@/lib/catalog';
import { stockStatus } from '@/lib/stock';
import { absolute, jsonLd } from '@/lib/seo';
import { site } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };

/** Priced products are built ahead; the rest of the range renders on first visit. */
export function generateStaticParams() {
  return allProducts()
    .filter((p) => !p.lineId)
    .map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = getProductBySlug((await params).slug);
  if (!product) return {};
  const title = `${brandName(product.brand)} ${product.mfrPartNo} | ${product.title}`;
  return {
    title,
    description: product.description,
    alternates: { canonical: `/p/${product.slug}` },
    openGraph: { title },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = getProductBySlug((await params).slug);
  if (!product) notFound();

  const category = getCategory(product.categorySlug)!;
  const parent = category.parentSlug ? getCategory(category.parentSlug) : undefined;
  const crumbs: Crumb[] = [
    { name: 'Home', href: '/' },
    ...(parent ? [{ name: parent.name, href: categoryHref(parent.slug) }] : []),
    { name: category.name, href: categoryHref(category.slug) },
    {
      name: product.hasPartNo === false ? product.title : product.mfrPartNo,
      href: `/p/${product.slug}`,
    },
  ];
  const accessories = getProductsByIds(product.accessories);
  const alternatives = getProductsByIds(product.alternatives);
  const brand = brandName(product.brand);

  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description,
    sku: product.narvoltCode,
    mpn: product.mfrPartNo,
    brand: { '@type': 'Brand', name: brand },
    category: category.name,
    offers: product.priceOnRequest
      ? undefined
      : {
          '@type': 'Offer',
          url: absolute(`/p/${product.slug}`),
          priceCurrency: 'AUD',
          price: (product.price / 100).toFixed(2),
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: (product.price / 100).toFixed(2),
            priceCurrency: 'AUD',
            valueAddedTaxIncluded: false,
          },
          availability:
            stockStatus(product) === 'in-stock'
              ? 'https://schema.org/InStock'
              : 'https://schema.org/BackOrder',
          seller: { '@type': 'Organization', name: site.name },
        },
  };

  return (
    <div className="container-nv pb-10 pt-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(productLd)} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(breadcrumbJsonLd(crumbs, site.url))}
      />
      <Breadcrumbs items={crumbs} />

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1.05fr_400px] lg:gap-10">
        <Gallery title={product.title} images={product.images} />

        <div>
          <p className="eyebrow">
            <Link href={`/brands/${product.brand}`} className="hover:underline">
              {brand}
            </Link>{' '}
            · {product.series.replace(`${brand} `, '')}
          </p>
          <h1 className="mt-2 text-[30px] leading-tight tracking-[-0.8px] sm:text-[36px]">
            {product.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p className="font-mono text-lg font-medium">
              <span className="sr-only">Manufacturer part number: </span>
              {product.mfrPartNo}
            </p>
            {product.hasPartNo !== false && <CopyButton text={product.mfrPartNo} />}
          </div>
          <p className="mt-1 font-mono text-[13px] text-steel">
            Narvolt code {product.narvoltCode}
          </p>
          <p className="mt-5 text-[17px] leading-relaxed">{product.description}</p>
          <ul className="mt-5 grid grid-cols-2 gap-2 text-sm">
            {product.specs.slice(0, 4).map((s) => (
              <li key={s.key} className="rounded-ctl border border-line bg-white px-3 py-2">
                <span className="block font-mono text-[11px] uppercase tracking-[1px] text-steel">
                  {s.label}
                </span>
                <span className="font-semibold">
                  {s.value}
                  {s.unit ? ` ${s.unit}` : ''}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:sticky lg:top-[88px] lg:self-start">
          {product.priceOnRequest ? (
            <QuoteCard product={product} />
          ) : (
            <PriceCard product={product} />
          )}
        </div>
      </div>

      <div className="mt-14">
        <InPageNav />

        <section id="specifications" className="scroll-mt-32 pt-10">
          <h2 className="text-2xl tracking-[-0.5px]">Specifications</h2>
          <div className="card mt-4 max-w-[760px] overflow-hidden">
            <table className="w-full text-[15px]">
              <tbody>
                {[
                  { label: 'Brand', value: brand },
                  { label: 'Series', value: product.series },
                  { label: 'Manufacturer part no.', value: product.mfrPartNo, mono: true },
                  ...product.specs.map((s) => ({
                    label: s.label,
                    value: `${s.value}${s.unit ? ` ${s.unit}` : ''}`,
                  })),
                ].map((row, i) => (
                  <tr key={row.label} className={i % 2 ? 'bg-paper' : ''}>
                    <th scope="row" className="w-1/2 px-4 py-2.5 text-left font-medium text-steel">
                      {row.label}
                    </th>
                    <td className={`px-4 py-2.5 ${'mono' in row && row.mono ? 'font-mono' : ''}`}>
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!product.verified && (
            <p className="mt-2 text-xs text-steel">
              Specifications to be confirmed against the manufacturer datasheet.
            </p>
          )}
        </section>

        <section id="downloads" className="scroll-mt-32 pt-12">
          <h2 className="text-2xl tracking-[-0.5px]">Downloads</h2>
          {product.downloads.length === 0 && (
            <p className="mt-3 text-steel">
              Datasheets and drawings are available on request.{' '}
              <Link href="/contact" className="link">
                Ask us
              </Link>
            </p>
          )}
          <ul className="mt-4 grid max-w-[760px] gap-3 sm:grid-cols-2">
            {product.downloads.map((d) => (
              <li key={d.label} className="card flex items-center gap-3 p-4">
                <DownloadIcon size={18} aria-hidden="true" className="text-eyebrow" />
                <span className="flex-1 font-semibold">{d.label}</span>
                {d.url ? (
                  <a href={d.url} className="link text-sm">
                    Download
                  </a>
                ) : (
                  <span className="text-sm text-steel">On request</span>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section id="accessories" className="scroll-mt-32 pt-12">
          <h2 className="text-2xl tracking-[-0.5px]">Fits with</h2>
          {accessories.length ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {accessories.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <p className="mt-2 text-steel">
              No accessories listed yet.{' '}
              <Link href="/contact" className="link">
                Ask an expert
              </Link>
              .
            </p>
          )}
        </section>

        <section id="alternatives" className="scroll-mt-32 pt-12">
          <h2 className="text-2xl tracking-[-0.5px]">Equivalent alternatives</h2>
          <p className="mt-1 text-steel">
            Similar ratings from other brands. Check the specs match your application before
            substituting.
          </p>
          {alternatives.length ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {alternatives.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <p className="mt-2 text-steel">No alternatives listed.</p>
          )}
        </section>
      </div>
    </div>
  );
}
