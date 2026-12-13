'use client';
import { Search } from 'lucide-react';
import clsx from 'clsx';

/** Placeholder search form; the Search step upgrades this to live autocomplete. */
export function SearchCombobox({
  variant = 'hero',
  className,
}: {
  variant?: 'hero' | 'compact';
  className?: string;
}) {
  const compact = variant === 'compact';
  return (
    <form action="/search" role="search" className={clsx('relative', className)}>
      <label htmlFor={`q-${variant}`} className="sr-only">
        Search by part number, product or brand
      </label>
      <input
        id={`q-${variant}`}
        name="q"
        type="search"
        placeholder={
          compact ? 'Search part no. or product' : 'Search part number, product or brand'
        }
        className={clsx(
          'w-full rounded-ctl bg-white text-ink',
          compact ? 'min-h-[40px] pl-9 pr-3 text-sm' : 'min-h-[60px] pl-5 pr-32 text-lg',
        )}
      />
      {compact ? (
        <Search
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-steel"
        />
      ) : (
        <button
          type="submit"
          className="absolute right-2 top-2 bottom-2 rounded-ctl bg-signal px-5 font-semibold text-ink"
        >
          Search
        </button>
      )}
    </form>
  );
}
