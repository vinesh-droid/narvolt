import Link from 'next/link';
import { ArrowRight, Building2, Factory, HardHat, Wrench } from 'lucide-react';
import { LinkButton } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { ProductCard } from '@/components/product/ProductCard';
import { allBrands, popularProducts } from '@/lib/catalog';
import { guides } from '@/lib/guides';

function SectionHead({
  eyebrow,
  title,
  link,
}: {
  eyebrow: string;
  title: string;
  link?: { href: string; label: string };
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-2 text-[30px] tracking-[-0.8px]">{title}</h2>
      </div>
      {link && (
        <Link href={link.href} className="link inline-flex items-center gap-1 text-sm">
          {link.label} <ArrowRight size={14} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

const audiences = [
  {
    icon: Building2,
    title: 'Panel builders',
    text: 'Paste or upload a BOM, check stock line by line, and order the lot in one go.',
    href: '/quick-order',
    cta: 'Upload a BOM',
  },
  {
    icon: Wrench,
    title: 'Maintenance engineers',
    text: 'Search the exact manufacturer part number and see what is on the shelf at St Marys now.',
    href: '/search',
    cta: 'Find a replacement',
  },
  {
    icon: HardHat,
    title: 'Electrical contractors',
    text: 'Order from site on your phone. Pick up from St Marys or have it sent to the job.',
    href: '/contact#delivery',
    cta: 'Delivery & pickup',
  },
  {
    icon: Factory,
    title: 'OEMs & machine builders',
    text: 'Saved job lists, approved brands and volume pricing on repeat orders.',
    href: '/trade-account',
    cta: 'Open a trade account',
  },
];

export function AudienceCards() {
  return (
    <section className="container-nv mt-16">
      <Reveal>
        <SectionHead eyebrow="For trade buyers" title="Built for how you buy" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {audiences.map(({ icon: Icon, ...a }) => (
            <Link key={a.title} href={a.href} className="card card-lift group flex flex-col p-6">
              <Icon size={26} aria-hidden="true" className="text-eyebrow" />
              <h3 className="mt-4 text-lg tracking-[-0.5px]">{a.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-steel">{a.text}</p>
              <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold group-hover:text-eyebrow">
                {a.cta} <ArrowRight size={14} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

export function ExplorerPromo() {
  return (
    <section className="container-nv mt-16">
      <Reveal>
        <div className="grid items-center gap-8 rounded-panel bg-ink p-8 text-white md:grid-cols-[1.3fr_1fr] md:p-12">
          <div>
            <p className="eyebrow !text-signal">Panel explorer</p>
            <h2 className="mt-3 text-[32px] leading-tight tracking-[-1px]">
              See inside a switchboard. Shop every part.
            </h2>
            <p className="mt-3 max-w-[520px] text-on-dark">
              Explode a switchboard, motor control panel or automation panel and click any component
              to see what it does and where to buy it.
            </p>
            <LinkButton href="/explore" size="lg" className="mt-6">
              Explore a panel <ArrowRight size={16} aria-hidden="true" />
            </LinkButton>
          </div>
          <ul
            className="grid grid-cols-2 gap-2 font-mono text-[13px] text-on-dark"
            aria-label="Panels you can explore"
          >
            {['Switchboard', 'Motor control panel', 'Automation panel', '30 parts to explore'].map(
              (t, i) => (
                <li key={t} className="rounded-ctl border border-white/10 p-4">
                  <span className="text-signal">{String(i + 1).padStart(2, '0')}</span>
                  <br />
                  {t}
                </li>
              ),
            )}
          </ul>
        </div>
      </Reveal>
    </section>
  );
}

export function PopularProducts() {
  return (
    <section className="container-nv mt-16">
      <Reveal>
        <SectionHead
          eyebrow="Fast movers"
          title="Popular this week"
          link={{ href: '/c/circuit-protection', label: 'Shop all products' }}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popularProducts(4).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </Reveal>
    </section>
  );
}

export function QuickOrderBand() {
  return (
    <section className="container-nv mt-16">
      <Reveal>
        <div className="grid gap-8 rounded-panel bg-ink p-8 text-white md:grid-cols-[1fr_1.2fr] md:p-12">
          <div>
            <p className="eyebrow !text-signal">Quick order</p>
            <h2 className="mt-3 text-[32px] leading-tight tracking-[-1px]">
              Know your part numbers? Paste the list.
            </h2>
            <p className="mt-3 text-on-dark">
              One line per part: <span className="font-mono text-white">part, qty</span>. We match
              each line, show stock and price, and you add the lot to cart.
            </p>
          </div>
          <form action="/quick-order" className="flex flex-col gap-3">
            <label htmlFor="home-lines" className="text-sm font-semibold">
              Part numbers and quantities
            </label>
            <textarea
              id="home-lines"
              name="lines"
              rows={5}
              placeholder={'S201-C16, 20\nLC1D09BD, 4\nSDR-120-24, 2'}
              className="rounded-ctl bg-white p-3 font-mono text-[14px] text-ink"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                className="inline-flex min-h-tap items-center rounded-ctl bg-signal px-5 font-semibold text-ink transition duration-fast hover:brightness-110 active:scale-[0.98]"
              >
                Check stock & price
              </button>
              <LinkButton href="/quick-order#upload" variant="outline-dark">
                Upload BOM
              </LinkButton>
            </div>
          </form>
        </div>
      </Reveal>
    </section>
  );
}

export function BrandGrid() {
  return (
    <section className="container-nv mt-16">
      <Reveal>
        <SectionHead
          eyebrow="Genuine stock"
          title="Shop by brand"
          link={{ href: '/brands', label: 'All brands' }}
        />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {allBrands().map((b) => (
            <li key={b.slug}>
              <Link
                href={`/brands/${b.slug}`}
                className="card card-lift flex min-h-[88px] items-center justify-center p-4 text-center font-display text-lg font-bold tracking-[-0.5px] hover:text-eyebrow"
              >
                {b.name}
              </Link>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}

export function GuideCards() {
  return (
    <section className="container-nv mt-16">
      <Reveal>
        <SectionHead
          eyebrow="Selection guides"
          title="Pick the right part first time"
          link={{ href: '/guides', label: 'All guides' }}
        />
        <div className="grid gap-4 md:grid-cols-3">
          {guides.map((g) => (
            <Link
              key={g.slug}
              href={`/guides/${g.slug}`}
              className="card card-lift group flex flex-col p-6"
            >
              <p className="eyebrow">{g.readMinutes} min read</p>
              <h3 className="mt-2 text-xl leading-snug tracking-[-0.5px] group-hover:text-eyebrow">
                {g.title}
              </h3>
              <p className="mt-2 text-[15px] text-steel">{g.summary}</p>
            </Link>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
