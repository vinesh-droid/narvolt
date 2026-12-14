import Link from 'next/link';
import { ArrowRight, BadgeCheck, Headset, Truck, Wallet } from 'lucide-react';
import { ProductCard } from '@/components/product/ProductCard';
import { allBrands, categoryHref, menu, popularProducts } from '@/lib/catalog';
import { categoryIcon } from '@/lib/category-icons';
import { guides } from '@/lib/guides';
import { site } from '@/lib/site';

function SectionHead({ title, link }: { title: string; link?: { href: string; label: string } }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
      <h2 className="text-[26px] tracking-[-0.6px]">{title}</h2>
      {link && (
        <Link
          href={link.href}
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
        >
          {link.label} <ArrowRight size={14} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

const promises = [
  { icon: Truck, title: 'Fast dispatch', text: `Order by ${site.cutOff}, sent same day` },
  { icon: Wallet, title: 'Trade pricing', text: '30-day accounts for businesses' },
  { icon: BadgeCheck, title: 'Genuine stock', text: 'Straight from the manufacturers' },
  { icon: Headset, title: 'Real people', text: `Call us on ${site.phone}` },
];

export function PromiseStrip() {
  return (
    <section aria-label="Why buy from us" className="container-nv mt-4">
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-line bg-line lg:grid-cols-4">
        {promises.map(({ icon: Icon, ...p }) => (
          <li key={p.title} className="flex items-center gap-3 bg-white px-5 py-4">
            <Icon size={28} aria-hidden="true" className="shrink-0 text-brand" />
            <div>
              <p className="font-semibold leading-tight">{p.title}</p>
              <p className="text-[13px] text-steel">{p.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ShopByCategory() {
  const groups = menu();
  return (
    <section className="container-nv mt-12">
      <SectionHead title="Shop by category" />
      <div className="space-y-8">
        {groups.map(({ group, children }) => (
          <div key={group.slug}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-sans text-[17px] font-bold">{group.name}</h3>
              <Link
                href={categoryHref(group.slug)}
                className="text-sm font-semibold text-brand hover:underline"
              >
                Shop all
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {children.map((c) => {
                const Icon = categoryIcon(c.slug);
                return (
                  <li key={c.slug}>
                    <Link
                      href={categoryHref(c.slug)}
                      className="card group flex h-full flex-col items-center bg-white p-4 text-center transition duration-fast hover:border-brand hover:shadow-lift"
                    >
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand transition duration-fast group-hover:bg-brand group-hover:text-white">
                        <Icon size={30} strokeWidth={1.6} aria-hidden="true" />
                      </span>
                      <span className="mt-3 text-[14px] font-semibold leading-snug">{c.name}</span>
                      <span className="mt-auto pt-2 text-[12px] font-bold uppercase tracking-wide text-brand">
                        Shop now
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function PopularProducts() {
  return (
    <section className="container-nv mt-12">
      <SectionHead
        title="Popular products"
        link={{ href: '/c/circuit-protection', label: 'Shop all products' }}
      />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
        {popularProducts(10).map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}

export function BrandGrid() {
  return (
    <section className="container-nv mt-12">
      <SectionHead title="Shop by brand" link={{ href: '/brands', label: 'All brands' }} />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {allBrands().map((b) => (
          <li key={b.slug}>
            <Link
              href={`/brands/${b.slug}`}
              className="card flex min-h-[80px] items-center justify-center bg-white p-4 text-center font-display text-[17px] font-bold tracking-[-0.3px] text-ink/80 transition duration-fast hover:border-brand hover:text-brand"
            >
              {b.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function QuickOrderBand() {
  return (
    <section className="container-nv mt-12">
      <div className="grid gap-6 rounded-panel bg-brand-soft p-6 md:grid-cols-[1fr_1.2fr] md:p-10">
        <div>
          <h2 className="text-[28px] leading-tight tracking-[-0.6px]">
            Know your part numbers? Paste the list.
          </h2>
          <p className="mt-2 text-steel">
            One line per part: <span className="font-mono text-ink">part, qty</span>. We match each
            line, show stock and price, and you add the lot to your cart.
          </p>
        </div>
        <form action="/quick-order" className="flex flex-col gap-3">
          <label htmlFor="home-lines" className="text-sm font-semibold">
            Part numbers and quantities
          </label>
          <textarea
            id="home-lines"
            name="lines"
            rows={4}
            placeholder={'S201-C16, 20\nLC1D09BD, 4\nSDR-120-24, 2'}
            className="rounded-ctl border border-line bg-white p-3 font-mono text-[14px] text-ink"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="inline-flex min-h-tap items-center rounded-ctl bg-brand px-5 font-semibold text-white transition duration-fast hover:bg-brand-dark active:scale-[0.98]"
            >
              Check stock & price
            </button>
            <Link
              href="/quick-order#upload"
              className="inline-flex min-h-tap items-center rounded-ctl border border-brand px-5 font-semibold text-brand hover:bg-white"
            >
              Upload a spreadsheet
            </Link>
          </div>
        </form>
      </div>
    </section>
  );
}

export function GuideCards() {
  return (
    <section className="container-nv mt-12">
      <SectionHead title="Buying guides" link={{ href: '/guides', label: 'All guides' }} />
      <div className="grid gap-4 md:grid-cols-3">
        {guides.map((g) => (
          <Link
            key={g.slug}
            href={`/guides/${g.slug}`}
            className="card group flex flex-col bg-white p-6 transition duration-fast hover:border-brand"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-steel">
              {g.readMinutes} min read
            </p>
            <h3 className="mt-2 text-lg leading-snug tracking-[-0.3px] group-hover:text-brand">
              {g.title}
            </h3>
            <p className="mt-2 text-[15px] text-steel">{g.summary}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
