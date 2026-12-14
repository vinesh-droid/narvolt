'use client';
import { Search } from 'lucide-react';
import clsx from 'clsx';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useId, useMemo, useRef, useState } from 'react';
import { searchProducts } from '@/lib/search';
import { highlightPart, matchedWithoutSeparators } from '@/lib/part-number';
import { brandName, categoryHref } from '@/lib/catalog';
import { StockPill } from '@/components/ui/StockPill';

interface Option {
  id: string;
  href: string;
}

/**
 * Accessible search combobox with grouped suggestions:
 * Part numbers / Categories / Brand. Arrow keys move, Enter opens, Esc closes.
 */
export function SearchCombobox({
  variant = 'hero',
  className,
  defaultValue = '',
}: {
  variant?: 'hero' | 'compact' | 'header';
  className?: string;
  defaultValue?: string;
}) {
  const compact = variant === 'compact';
  const router = useRouter();
  const uid = useId();
  const listId = `${uid}-list`;
  const [q, setQ] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  const result = useMemo(
    () => (q.trim().length >= 2 ? searchProducts(q, { limit: 6 }) : null),
    [q],
  );

  const options: Option[] = useMemo(() => {
    if (!result) return [];
    return [
      ...result.parts.map((h) => ({
        id: `${uid}-p-${h.product.id}`,
        href: `/p/${h.product.slug}`,
      })),
      ...result.categories.map((c) => ({ id: `${uid}-c-${c.slug}`, href: categoryHref(c.slug) })),
      ...result.brands.map((b) => ({ id: `${uid}-b-${b.slug}`, href: `/brands/${b.slug}` })),
    ];
  }, [result, uid]);

  const showList = open && result !== null;
  const noSeparatorNote = result?.parts.some((h) =>
    matchedWithoutSeparators(h.product.mfrPartNo, q),
  );

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((a) => (options.length ? (a + 1) % options.length : -1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (options.length ? (a - 1 + options.length) % options.length : -1));
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    } else if (e.key === 'Enter' && active >= 0 && options[active]) {
      e.preventDefault();
      go(options[active].href);
    }
  };

  const optionClass = (id: string) =>
    clsx(
      'flex min-h-tap items-center gap-3 px-4 py-2 text-ink',
      options[active]?.id === id ? 'bg-row-hover' : 'hover:bg-row-hover',
    );

  const optProps = (id: string) => {
    return { id, role: 'option' as const, 'aria-selected': options[active]?.id === id };
  };

  return (
    <div className={clsx('relative', className)}>
      <form
        action="/search"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`);
        }}
      >
        <label htmlFor={`${uid}-q`} className="sr-only">
          Search by part number, product or brand
        </label>
        <input
          ref={inputRef}
          id={`${uid}-q`}
          name="q"
          type="search"
          autoComplete="off"
          spellCheck={false}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? options[active]?.id : undefined}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={onKeyDown}
          placeholder={
            compact ? 'Search part no. or product' : 'Search part number, product or brand'
          }
          className={clsx(
            'w-full rounded-ctl bg-white text-ink placeholder:text-steel',
            compact
              ? 'min-h-[40px] pl-9 pr-3 text-sm'
              : variant === 'header'
                ? 'min-h-[48px] border-2 border-brand pl-4 pr-28 text-[15px]'
                : 'min-h-[60px] pl-5 pr-32 text-lg',
          )}
        />
        {compact ? (
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-[12px] text-steel"
          />
        ) : (
          <button
            type="submit"
            className={clsx(
              'absolute rounded-ctl px-5 font-semibold transition duration-fast active:scale-[0.98]',
              variant === 'header'
                ? 'bottom-1 right-1 top-1 bg-brand text-white hover:bg-brand-dark'
                : 'bottom-2 right-2 top-2 bg-signal text-ink hover:brightness-110',
            )}
          >
            Search
          </button>
        )}
      </form>

      {showList && (
        <div
          className={clsx(
            'nv-drop absolute left-0 z-40 mt-2 overflow-hidden rounded-card border border-line bg-white text-left shadow-lift',
            compact ? 'w-[min(480px,calc(100vw-32px))]' : 'right-0',
          )}
          data-state="open"
        >
          <div
            id={listId}
            role="listbox"
            aria-label="Search suggestions"
            className="max-h-[70vh] overflow-y-auto py-2"
          >
            {result.parts.length > 0 && (
              <div role="group" aria-labelledby={`${uid}-gp`}>
                <p id={`${uid}-gp`} className="eyebrow px-4 pb-1 pt-2">
                  Part numbers
                </p>
                {result.parts.map(({ product }) => {
                  const id = `${uid}-p-${product.id}`;
                  return (
                    <Link
                      key={id}
                      href={`/p/${product.slug}`}
                      {...optProps(id)}
                      className={optionClass(id)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setOpen(false)}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block font-mono text-[14px] font-medium">
                          {highlightPart(product.mfrPartNo, q).map((s, i) =>
                            s.match ? (
                              <mark key={i} className="rounded-sm bg-signal/40 text-ink">
                                {s.text}
                              </mark>
                            ) : (
                              <span key={i}>{s.text}</span>
                            ),
                          )}
                        </span>
                        <span className="block truncate text-sm text-steel">
                          {brandName(product.brand)} · {product.title}
                        </span>
                      </span>
                      <StockPill product={product} className="hidden sm:inline-flex" />
                    </Link>
                  );
                })}
                {noSeparatorNote && (
                  <p className="px-4 pb-1 text-xs text-steel">Matched without the dash.</p>
                )}
              </div>
            )}
            {result.categories.length > 0 && (
              <div
                role="group"
                aria-labelledby={`${uid}-gc`}
                className="mt-1 border-t border-line pt-1"
              >
                <p id={`${uid}-gc`} className="eyebrow px-4 pb-1 pt-2">
                  Categories
                </p>
                {result.categories.map((c) => {
                  const id = `${uid}-c-${c.slug}`;
                  return (
                    <Link
                      key={id}
                      href={categoryHref(c.slug)}
                      {...optProps(id)}
                      className={optionClass(id)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setOpen(false)}
                    >
                      {c.name}
                    </Link>
                  );
                })}
              </div>
            )}
            {result.brands.length > 0 && (
              <div
                role="group"
                aria-labelledby={`${uid}-gb`}
                className="mt-1 border-t border-line pt-1"
              >
                <p id={`${uid}-gb`} className="eyebrow px-4 pb-1 pt-2">
                  Brand
                </p>
                {result.brands.map((b) => {
                  const id = `${uid}-b-${b.slug}`;
                  return (
                    <Link
                      key={id}
                      href={`/brands/${b.slug}`}
                      {...optProps(id)}
                      className={optionClass(id)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setOpen(false)}
                    >
                      {b.name}
                    </Link>
                  );
                })}
              </div>
            )}
            {options.length === 0 && (
              <p className="px-4 py-3 text-sm text-steel">No matches for “{q}”.</p>
            )}
            {result.didYouMean && (
              <p className="border-t border-line px-4 pt-2 text-sm">
                Did you mean{' '}
                <button
                  type="button"
                  className="link font-mono"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setQ(result.didYouMean!);
                    inputRef.current?.focus();
                  }}
                >
                  {result.didYouMean}
                </button>
                ?
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
