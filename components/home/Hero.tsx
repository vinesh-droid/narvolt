import Link from 'next/link';
import { ArrowRight, FileSpreadsheet, Handshake } from 'lucide-react';
import { LinkButton } from '@/components/ui/Button';

const popular = ['S201-C16', 'LC1D09BD', 'SDR-120-24', '3RV2011', 'RCBO 30mA', 'UT 4'];

/** Promo banner row: one large banner and two smaller offer tiles, like a wholesaler's home page. */
export function Hero() {
  return (
    <section className="container-nv mt-5 grid gap-4 lg:grid-cols-[2fr_1fr]">
      <div className="relative overflow-hidden rounded-panel bg-gradient-to-br from-brand via-brand to-brand-dark p-8 text-white sm:p-10">
        <svg
          aria-hidden="true"
          viewBox="0 0 200 200"
          className="pointer-events-none absolute -right-10 -top-10 h-[340px] w-[340px] opacity-[0.12]"
        >
          <polygon points="80,0 130,0 110,80 150,80 70,200 90,110 50,110" fill="white" />
        </svg>
        <p className="inline-flex rounded bg-signal px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-ink">
          Trade prices, every day
        </p>
        <h1 className="mt-4 max-w-[560px] text-[34px] leading-[1.08] tracking-[-1px] sm:text-[46px]">
          Electrical & automation parts, delivered fast.
        </h1>
        <p className="mt-3 max-w-[520px] text-[17px] text-white/85">
          Breakers, contactors, drives, PLCs, power supplies and panel gear from ABB, Schneider,
          Siemens, Phoenix Contact and more.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <LinkButton href="/c/circuit-protection" variant="accent" size="lg">
            Shop now <ArrowRight size={16} aria-hidden="true" />
          </LinkButton>
          <LinkButton href="/trade-account" variant="outline-dark" size="lg">
            Open a trade account
          </LinkButton>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-white/75">Popular searches:</span>
          {popular.map((q) => (
            <Link
              key={q}
              href={`/search?q=${encodeURIComponent(q)}`}
              className="rounded-full bg-white/15 px-3 py-1 font-mono text-[13px] hover:bg-white/25"
            >
              {q}
            </Link>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <Link
          href="/quick-order"
          className="group flex flex-col justify-between rounded-panel bg-ink p-6 text-white hover:bg-[#121c30]"
        >
          <FileSpreadsheet size={30} aria-hidden="true" className="text-signal" />
          <div className="mt-6">
            <h2 className="text-[22px] leading-tight">Got a parts list?</h2>
            <p className="mt-1 text-[15px] text-on-dark">
              Paste part numbers or upload a spreadsheet and order it all at once.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 font-semibold text-signal group-hover:underline">
              Quick order <ArrowRight size={15} aria-hidden="true" />
            </span>
          </div>
        </Link>
        <Link
          href="/trade-account"
          className="group flex flex-col justify-between rounded-panel border border-line bg-white p-6 hover:border-brand"
        >
          <Handshake size={30} aria-hidden="true" className="text-brand" />
          <div className="mt-6">
            <h2 className="text-[22px] leading-tight">30-day trade accounts</h2>
            <p className="mt-1 text-[15px] text-steel">
              Account pricing, saved job lists and easy reorders for your business.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 font-semibold text-brand group-hover:underline">
              Apply in 2 minutes <ArrowRight size={15} aria-hidden="true" />
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
