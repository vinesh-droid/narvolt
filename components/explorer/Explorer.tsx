'use client';
import * as Tabs from '@radix-ui/react-tabs';
import { AnimatePresence, m } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { ArrowRight, Maximize2, Minimize2 } from 'lucide-react';
import { panels, STAGE } from '@/data/panels';
import type { Panel } from '@/types/catalog';
import { categoryHref } from '@/lib/catalog';
import { partStyles } from './partStyles';

const EASE = [0.2, 0.8, 0.2, 1] as const;

/** Scales the fixed 760×560 stage down to fit narrow screens. */
function useFitScale() {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setScale(Math.min(1, (entry?.contentRect.width ?? STAGE.w) / STAGE.w)),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, scale };
}

function PanelView({ panel }: { panel: Panel }) {
  const router = useRouter();
  const [exploded, setExploded] = useState(false);
  const [selected, setSelected] = useState(0);
  const partRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const { ref, scale } = useFitScale();
  const part = panel.parts[selected]!;

  const move = (delta: number, focus = true) => {
    const next = (selected + delta + panel.parts.length) % panel.parts.length;
    setSelected(next);
    if (focus) partRefs.current[next]?.focus();
  };

  const onKey = (e: React.KeyboardEvent, focusStage: boolean) => {
    if (['ArrowRight', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      move(1, focusStage);
    } else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      move(-1, focusStage);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      router.push(categoryHref(part.categorySlug));
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,760px)_1fr]">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-steel">{panel.hint}</p>
          <button
            type="button"
            aria-pressed={exploded}
            onClick={() => setExploded((x) => !x)}
            className="inline-flex min-h-tap items-center gap-2 rounded-ctl bg-signal px-4 font-semibold text-ink transition duration-fast hover:brightness-110 active:scale-[0.98]"
          >
            {exploded ? (
              <Minimize2 size={16} aria-hidden="true" />
            ) : (
              <Maximize2 size={16} aria-hidden="true" />
            )}
            {exploded ? 'Assemble' : 'Explode view'}
          </button>
        </div>

        {/* Stage */}
        <div ref={ref} className="w-full">
          <div className="overflow-hidden rounded-panel bg-ink" style={{ height: STAGE.h * scale }}>
            <div
              role="group"
              aria-label={`${panel.name} parts. Use arrow keys to move between parts and Enter to shop the selected part.`}
              className="relative origin-top-left"
              style={{ width: STAGE.w, height: STAGE.h, transform: `scale(${scale})` }}
            >
              {/* Enclosure and back plate */}
              <m.svg
                aria-hidden="true"
                width={STAGE.w}
                height={STAGE.h}
                className="absolute inset-0"
                animate={{ opacity: exploded ? 0.25 : 1 }}
                transition={{ duration: 0.65, ease: EASE }}
              >
                <rect
                  x="48"
                  y="36"
                  width="664"
                  height="488"
                  rx="14"
                  fill="#1a2335"
                  stroke="#334155"
                  strokeWidth="2"
                />
                <rect x="70" y="56" width="620" height="448" rx="6" fill="#26324a" />
                {[90, 196].map((y) => (
                  <rect key={y} x="76" y={y + 50} width="608" height="10" rx="2" fill="#3b475e" />
                ))}
                {[60, 700].map((cx) =>
                  [52, 508].map((cy) => (
                    <circle key={`${cx}${cy}`} cx={cx} cy={cy} r="4" fill="#475569" />
                  )),
                )}
              </m.svg>

              {panel.parts.map((p, i) => {
                const s = partStyles[p.style];
                const isSel = i === selected;
                return (
                  <m.button
                    key={p.label + i}
                    ref={(el) => {
                      partRefs.current[i] = el;
                    }}
                    type="button"
                    tabIndex={isSel ? 0 : -1}
                    aria-label={`${i + 1}. ${p.label}`}
                    aria-pressed={isSel}
                    onClick={() => setSelected(i)}
                    onKeyDown={(e) => onKey(e, true)}
                    initial={false}
                    animate={{ x: exploded ? p.dx : 0, y: exploded ? p.dy : 0 }}
                    transition={{
                      duration: 0.65,
                      ease: EASE,
                      delay: exploded ? i * 0.04 : (panel.parts.length - i) * 0.02,
                    }}
                    className={clsx(
                      'group absolute rounded-[4px] outline outline-[3px] outline-offset-2 outline-transparent transition-[outline-color] duration-fast',
                      'hover:z-10 hover:outline-signal focus-visible:z-10 focus-visible:outline-signal',
                      isSel && 'z-10 !outline-signal',
                    )}
                    style={{ left: p.x, top: p.y, width: p.w, height: p.h, ...s.style }}
                  >
                    {p.w >= 64 && p.h >= 40 && (
                      <span
                        className="pointer-events-none absolute inset-x-1 bottom-1 truncate text-center font-mono text-[10px] font-medium leading-tight"
                        style={{ color: s.text }}
                        aria-hidden="true"
                      >
                        {p.label}
                      </span>
                    )}
                    <AnimatePresence>
                      {exploded && (
                        <m.span
                          aria-hidden="true"
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: EASE, delay: 0.45 + i * 0.04 }}
                          className="absolute -left-2.5 -top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-signal font-mono text-[11px] font-bold text-ink shadow"
                        >
                          {i + 1}
                        </m.span>
                      )}
                    </AnimatePresence>
                  </m.button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Detail + list */}
      <div className="space-y-4">
        <div className="card p-5" aria-live="polite">
          <p className="eyebrow">{part.cat}</p>
          <h3 className="mt-1 text-2xl tracking-[-0.5px]">
            <span className="mr-2 font-mono text-base text-steel">
              {String(selected + 1).padStart(2, '0')}
            </span>
            {part.label}
          </h3>
          <p className="mt-2 text-steel">{part.desc}</p>
          <Link
            href={categoryHref(part.categorySlug)}
            className="mt-4 inline-flex min-h-tap items-center gap-1.5 rounded-ctl bg-ink px-4 font-semibold text-white hover:bg-[#1a2333]"
          >
            Shop {part.cat.toLowerCase()} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <ol className="card divide-y divide-line" aria-label={`${panel.name} parts list`}>
          {panel.parts.map((p, i) => (
            <li key={p.label + i}>
              <button
                type="button"
                aria-current={i === selected ? 'true' : undefined}
                onClick={() => setSelected(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') return; // Enter = select via click here
                  if (e.key.startsWith('Arrow')) {
                    e.preventDefault();
                    const next =
                      (i +
                        (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1) +
                        panel.parts.length) %
                      panel.parts.length;
                    setSelected(next);
                    (
                      e.currentTarget.closest('ol')?.querySelectorAll('button')[next] as
                        HTMLButtonElement | undefined
                    )?.focus();
                  }
                }}
                className={clsx(
                  'flex min-h-tap w-full items-center gap-3 px-4 py-2 text-left text-[15px] transition-colors duration-fast',
                  i === selected ? 'bg-row-hover font-semibold' : 'hover:bg-row-hover',
                )}
              >
                <span
                  className={clsx(
                    'flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold',
                    i === selected ? 'bg-signal text-ink' : 'bg-paper text-steel',
                  )}
                >
                  {i + 1}
                </span>
                <span className="flex-1">{p.label}</span>
                <span className="hidden font-mono text-[11px] uppercase tracking-[1px] text-steel sm:inline">
                  {p.cat}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export function Explorer() {
  return (
    <Tabs.Root defaultValue={panels[0]!.id}>
      <Tabs.List
        aria-label="Panel type"
        className="mb-6 inline-flex flex-wrap gap-1 rounded-ctl border border-line bg-white p-1"
      >
        {panels.map((p) => (
          <Tabs.Trigger
            key={p.id}
            value={p.id}
            className="min-h-[40px] rounded-[8px] px-4 text-[15px] font-semibold text-steel transition-colors duration-fast hover:text-ink data-[state=active]:bg-ink data-[state=active]:text-white"
          >
            {p.name}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {panels.map((p) => (
        <Tabs.Content key={p.id} value={p.id} className="outline-none">
          <PanelView panel={p} />
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
