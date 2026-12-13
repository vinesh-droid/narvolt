import Link from 'next/link';
import { SearchCombobox } from '@/components/search/SearchCombobox';
import { DinRailIllustration } from './DinRailIllustration';

const popular = ['S201-C16', 'LC1D09BD', 'SDR-120-24', '3RV2011', 'RCBO 30mA', 'UT 4'];

export function Hero() {
  return (
    <section className="bg-ink text-white">
      <div className="container-nv grid items-center gap-10 py-14 md:py-20 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="eyebrow !text-signal">Industrial electrical & automation supply</p>
          <h1 className="mt-4 text-[40px] leading-[1.05] tracking-[-1.2px] sm:text-[52px] lg:text-[60px] lg:tracking-[-1.6px]">
            Every part for the panel. One search away.
          </h1>
          <p className="mt-5 max-w-[560px] text-lg leading-relaxed text-on-dark">
            Genuine protection, motor control, automation and panel-build parts from the brands you
            specify. Search by manufacturer part number, check stock at St Marys and order on trade
            terms.
          </p>
          <SearchCombobox variant="hero" className="mt-8 max-w-[640px]" />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-sm text-on-dark">Popular:</span>
            {popular.map((q) => (
              <Link
                key={q}
                href={`/search?q=${encodeURIComponent(q)}`}
                className="inline-flex min-h-[36px] items-center rounded-full border border-white/20 px-3 font-mono text-[13px] font-medium text-white hover:border-signal hover:text-signal"
              >
                {q}
              </Link>
            ))}
          </div>
        </div>
        <DinRailIllustration className="mx-auto hidden w-full max-w-[520px] md:block" />
      </div>
    </section>
  );
}
