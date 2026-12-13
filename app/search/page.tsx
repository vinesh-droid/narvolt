import type { Metadata } from 'next';
import Link from 'next/link';
import { ResultsTable } from '@/components/category/ResultsTable';
import { SearchCombobox } from '@/components/search/SearchCombobox';
import { LinkButton } from '@/components/ui/Button';
import { allBrands, categoryHref } from '@/lib/catalog';
import { searchProducts } from '@/lib/search';
import { matchedWithoutSeparators } from '@/lib/part-number';

type Props = { searchParams: Promise<{ q?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams;
  return { title: q ? `Search: ${q}` : 'Search', robots: { index: false } };
}

export default async function SearchPage({ searchParams }: Props) {
  const { q = '' } = await searchParams;
  const result = searchProducts(q);
  const brandNames = Object.fromEntries(allBrands().map((b) => [b.slug, b.name]));
  const products = result.parts.map((h) => h.product);
  const exact = result.parts.filter((h) => h.match !== 'fuzzy').length;
  const noDash = result.parts.some((h) => matchedWithoutSeparators(h.product.mfrPartNo, q));

  return (
    <div className="container-nv pb-24 pt-8">
      <h1 className="text-[34px] tracking-[-1px]">{q ? <>Results for “{q}”</> : 'Search parts'}</h1>
      <SearchCombobox
        variant="hero"
        defaultValue={q}
        className="mt-5 max-w-[720px] [&_input]:border [&_input]:border-line"
      />

      {q && (
        <p className="mt-4 text-steel" aria-live="polite">
          {exact > 0
            ? `${exact} ${exact === 1 ? 'product' : 'products'} found.`
            : result.parts.length > 0
              ? 'No exact match. These are the closest parts.'
              : 'No products found.'}
          {noDash && ' Matched without the dash.'}
          {result.didYouMean && (
            <>
              {' '}
              Did you mean{' '}
              <Link
                href={`/search?q=${encodeURIComponent(result.didYouMean)}`}
                className="link font-mono"
              >
                {result.didYouMean}
              </Link>
              ?
            </>
          )}
        </p>
      )}

      {(result.categories.length > 0 || result.brands.length > 0) && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Matching categories and brands">
          {result.categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={categoryHref(c.slug)}
                className="inline-flex min-h-[40px] items-center rounded-full border border-line bg-white px-4 text-sm font-semibold hover:border-ink"
              >
                Category: {c.name}
              </Link>
            </li>
          ))}
          {result.brands.map((b) => (
            <li key={b.slug}>
              <Link
                href={`/brands/${b.slug}`}
                className="inline-flex min-h-[40px] items-center rounded-full border border-line bg-white px-4 text-sm font-semibold hover:border-ink"
              >
                Brand: {b.name}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {products.length > 0 && (
        <div className="mt-6">
          <ResultsTable products={products} columns={[]} brandNames={brandNames} />
        </div>
      )}

      {q && result.parts.length === 0 && (
        <div className="card mt-6 p-8">
          <h2 className="text-xl">Can&apos;t find it?</h2>
          <p className="mt-1 text-steel">
            We can source parts that aren&apos;t listed. Send us the part number and quantity and
            we&apos;ll quote it.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <LinkButton href={`/quick-order?lines=${encodeURIComponent(`${q}, 1`)}`}>
              Send to quote
            </LinkButton>
            <LinkButton href="/contact" variant="outline">
              Talk to a person
            </LinkButton>
          </div>
        </div>
      )}
    </div>
  );
}
