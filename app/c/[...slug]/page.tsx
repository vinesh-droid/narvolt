import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import clsx from 'clsx';
import { X } from 'lucide-react';
import { ProductCard } from '@/components/product/ProductCard';
import { categoryIcon } from '@/lib/category-icons';
import { Breadcrumbs, breadcrumbJsonLd, type Crumb } from '@/components/layout/Breadcrumbs';
import { FilterPanel, SortSelect, type FacetWithOptions } from '@/components/category/FilterPanel';
import { ResultsTable } from '@/components/category/ResultsTable';
import { LinkButton } from '@/components/ui/Button';
import {
  allBrands,
  brandName,
  categoryHref,
  childCategories,
  getCategory,
  productsInCategory,
} from '@/lib/catalog';
import {
  applyFilters,
  facetOptions,
  parseFilters,
  sortOptions,
  toQuery,
  toggleValue,
} from '@/lib/filters';
import { getGuide } from '@/lib/guides';
import { jsonLd } from '@/lib/seo';
import { site } from '@/lib/site';

type Props = {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function load(params: Props['params']) {
  const { slug } = await params;
  const category = getCategory(slug[slug.length - 1] ?? '');
  // The URL must match the category's real path, e.g. /c/circuit-protection/mcb
  if (!category || categoryHref(category.slug) !== `/c/${slug.join('/')}`) notFound();
  return category;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await load(params);
  return {
    title: `${category.name}`,
    description:
      category.intro ??
      `Shop ${category.name.toLowerCase()} from leading brands. Prices ex GST, live warehouse stock.`,
    alternates: { canonical: categoryHref(category.slug) },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const category = await load(params);
  const sp = await searchParams;
  const state = parseFilters(sp, category);
  const listView = sp.view === 'list';
  const withView = (href: string) => href + (href.includes('?') ? '&' : '?') + 'view=list';
  const all = productsInCategory(category.slug);
  const results = applyFilters(all, state);
  const parent = category.parentSlug ? getCategory(category.parentSlug) : undefined;
  const children = childCategories(category.slug);
  const guide = category.guideSlug ? getGuide(category.guideSlug) : undefined;
  const brandNames = Object.fromEntries(allBrands().map((b) => [b.slug, b.name]));

  const crumbs: Crumb[] = [
    { name: 'Home', href: '/' },
    ...(parent ? [{ name: parent.name, href: categoryHref(parent.slug) }] : []),
    { name: category.name, href: categoryHref(category.slug) },
  ];

  const facets: FacetWithOptions[] = category.facets.map((facet) => ({
    facet,
    options: facetOptions(all, state, facet.key).map((o) => ({
      ...o,
      label:
        facet.key === 'brand'
          ? brandName(o.value)
          : facet.key === 'current'
            ? `${o.value} A`
            : o.value,
    })),
  }));

  const columns = category.facets
    .filter((f) => f.key !== 'brand')
    .slice(0, 4)
    .map((f) => ({ key: f.key, label: f.label.replace(/ \(.*\)/, '') }));

  const applied = Object.entries(state.values).flatMap(([key, vals]) =>
    vals.map((v) => ({
      label:
        key === 'brand'
          ? brandName(v)
          : `${category.facets.find((f) => f.key === key)?.label ?? key}: ${v}`,
      href: categoryHref(category.slug) + toQuery(toggleValue(state, key, v)),
    })),
  );
  if (state.inStock)
    applied.push({
      label: 'In stock',
      href: categoryHref(category.slug) + toQuery({ ...state, inStock: false }),
    });

  return (
    <div className="container-nv pb-24 pt-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(breadcrumbJsonLd(crumbs, site.url))}
      />
      <Breadcrumbs items={crumbs} />
      <h1 className="mt-4 text-[36px] leading-tight tracking-[-1px] sm:text-[44px]">
        {category.name}
      </h1>
      {category.intro && (
        <p className="mt-2 max-w-[760px] text-lg text-steel">
          {category.intro}{' '}
          {guide && (
            <Link href={`/guides/${guide.slug}`} className="link">
              Read: {guide.title}
            </Link>
          )}
        </p>
      )}

      {children.length > 0 && (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {children.map((c) => {
            const Icon = categoryIcon(c.slug);
            return (
              <li key={c.slug}>
                <Link
                  href={categoryHref(c.slug)}
                  className="card group flex h-full flex-col items-center bg-white p-4 text-center transition duration-fast hover:border-brand hover:shadow-lift"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand group-hover:bg-brand group-hover:text-white">
                    <Icon size={26} strokeWidth={1.6} aria-hidden="true" />
                  </span>
                  <span className="mt-2 text-[14px] font-semibold leading-snug">{c.name}</span>
                  <span className="mt-auto pt-1.5 text-[12px] font-bold uppercase tracking-wide text-brand">
                    Shop now
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside aria-label="Filters">
          <details className="group lg:hidden">
            <summary className="flex min-h-tap cursor-pointer list-none items-center justify-between rounded-ctl border border-line bg-white px-4 font-semibold">
              Filters {applied.length > 0 && `(${applied.length})`}
              <span aria-hidden="true" className="transition group-open:rotate-45">
                +
              </span>
            </summary>
            <div className="mt-4">
              <FilterPanel facets={facets} state={state} />
            </div>
          </details>
          <div className="hidden lg:block">
            <FilterPanel facets={facets} state={state} />
          </div>
        </aside>

        <section aria-labelledby="results-heading">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2
              id="results-heading"
              className="font-sans text-[15px] font-semibold"
              aria-live="polite"
            >
              {results.length} {results.length === 1 ? 'product' : 'products'}
            </h2>
            <div className="flex items-center gap-3">
              <div className="flex overflow-hidden rounded-ctl border border-line bg-white text-sm font-semibold">
                <Link
                  href={categoryHref(category.slug) + toQuery(state)}
                  scroll={false}
                  aria-current={!listView ? 'true' : undefined}
                  className={clsx(
                    'px-3 py-2',
                    !listView ? 'bg-brand text-white' : 'hover:text-brand',
                  )}
                >
                  Grid
                </Link>
                <Link
                  href={withView(categoryHref(category.slug) + toQuery(state))}
                  scroll={false}
                  aria-current={listView ? 'true' : undefined}
                  className={clsx(
                    'px-3 py-2',
                    listView ? 'bg-brand text-white' : 'hover:text-brand',
                  )}
                >
                  List
                </Link>
              </div>
              <SortSelect state={state} options={sortOptions} />
            </div>
          </div>
          {applied.length > 0 && (
            <ul className="mb-4 flex flex-wrap items-center gap-2" aria-label="Applied filters">
              {applied.map((a) => (
                <li key={a.href + a.label}>
                  <Link
                    href={a.href}
                    scroll={false}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-ink px-3 text-sm font-semibold text-white hover:bg-[#1a2333]"
                  >
                    {a.label}
                    <X size={14} aria-hidden="true" />
                    <span className="sr-only">(remove filter)</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link href={categoryHref(category.slug)} scroll={false} className="link text-sm">
                  Clear all
                </Link>
              </li>
            </ul>
          )}
          {results.length > 0 ? (
            listView ? (
              <ResultsTable products={results} columns={columns} brandNames={brandNames} />
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                {results.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )
          ) : (
            <div className="card p-10 text-center">
              <p className="font-semibold">No products match these filters.</p>
              <p className="mt-1 text-steel">
                {all.length === 0
                  ? 'This range is being added. Ask us for a price in the meantime.'
                  : 'Try removing a filter.'}
              </p>
              <LinkButton href="/contact" variant="outline" className="mt-4">
                Ask an expert
              </LinkButton>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-panel bg-ink p-6 text-white md:p-8">
            <div>
              <h2 className="text-2xl tracking-[-0.5px]">Buying for a project or in volume?</h2>
              <p className="mt-1 text-on-dark">
                Send your quantities and we&apos;ll come back with a project price.
              </p>
            </div>
            <LinkButton href="/contact?topic=volume" size="lg">
              Request volume price
            </LinkButton>
          </div>
        </section>
      </div>
    </div>
  );
}
