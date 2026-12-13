'use client';
import { useRouter, usePathname } from 'next/navigation';
import clsx from 'clsx';
import type { Facet } from '@/types/catalog';
import { toQuery, toggleValue, type FilterState } from '@/lib/filters';

export interface FacetWithOptions {
  facet: Facet;
  options: { value: string; label: string; count: number }[];
}

/** Left-hand filters. Every change updates the URL, so filtered pages can be shared and bookmarked. */
export function FilterPanel({ facets, state }: { facets: FacetWithOptions[]; state: FilterState }) {
  const router = useRouter();
  const pathname = usePathname();
  const go = (next: FilterState) => router.push(pathname + toQuery(next), { scroll: false });

  return (
    <div className="space-y-6">
      {facets.map(({ facet, options }) => {
        const selected = state.values[facet.key] ?? [];
        if (options.length === 0) return null;
        return (
          <fieldset key={facet.key}>
            <legend className="eyebrow mb-2">{facet.label}</legend>
            {facet.type === 'checkbox' && (
              <ul className="space-y-0.5">
                {options.map((o) => (
                  <li key={o.value}>
                    <label className="flex min-h-[40px] cursor-pointer items-center gap-3 rounded-md px-1 hover:bg-row-hover">
                      <input
                        type="checkbox"
                        className="h-[18px] w-[18px] accent-[#0B1220]"
                        checked={selected.includes(o.value)}
                        onChange={() => go(toggleValue(state, facet.key, o.value))}
                      />
                      <span className="flex-1 text-[15px]">{o.label}</span>
                      <span className="price text-sm text-steel">{o.count}</span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
            {facet.type === 'chips' && (
              <div className="flex flex-wrap gap-2">
                {options.map((o) => {
                  const on = selected.includes(o.value);
                  return (
                    <button
                      key={o.value}
                      type="button"
                      aria-pressed={on}
                      disabled={o.count === 0 && !on}
                      onClick={() => go(toggleValue(state, facet.key, o.value))}
                      className={clsx(
                        'min-h-[40px] rounded-full border px-3.5 text-sm font-semibold transition duration-fast disabled:opacity-40',
                        on
                          ? 'border-ink bg-ink text-white'
                          : 'border-line bg-white hover:border-ink',
                      )}
                    >
                      {o.label}
                      <span
                        className={clsx(
                          'price ml-1.5 font-normal',
                          on ? 'text-on-dark' : 'text-steel',
                        )}
                      >
                        {o.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            {facet.type === 'select' && (
              <select
                aria-label={facet.label}
                className="input"
                value={selected[0] ?? ''}
                onChange={(e) =>
                  go({
                    ...state,
                    values: {
                      ...state.values,
                      [facet.key]: e.target.value ? [e.target.value] : [],
                    },
                  })
                }
              >
                <option value="">Any</option>
                {options.map((o) => (
                  <option key={o.value} value={o.value} disabled={o.count === 0}>
                    {o.label} ({o.count})
                  </option>
                ))}
              </select>
            )}
          </fieldset>
        );
      })}
      <fieldset>
        <legend className="eyebrow mb-2">Availability</legend>
        <label className="flex min-h-[40px] cursor-pointer items-center gap-3 rounded-md px-1 hover:bg-row-hover">
          <input
            type="checkbox"
            className="h-[18px] w-[18px] accent-[#0B1220]"
            checked={state.inStock}
            onChange={() => go({ ...state, inStock: !state.inStock })}
          />
          <span className="text-[15px]">In stock at St Marys</span>
        </label>
      </fieldset>
    </div>
  );
}

export function SortSelect({
  state,
  options,
}: {
  state: FilterState;
  options: readonly { key: string; label: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="whitespace-nowrap text-steel">Sort by</span>
      <select
        className="input !w-auto"
        value={state.sort}
        onChange={(e) =>
          router.push(
            pathname + toQuery({ ...state, sort: e.target.value as FilterState['sort'] }),
            { scroll: false },
          )
        }
      >
        {options.map((o) => (
          <option key={o.key} value={o.key}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
