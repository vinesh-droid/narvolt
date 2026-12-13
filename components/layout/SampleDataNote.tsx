import { isDev } from '@/lib/site';

/** Shown in development only: reminds everyone the catalogue is sample data. */
export function SampleDataNote() {
  if (!isDev) return null;
  return (
    <p className="bg-lead-bg px-4 py-1.5 text-center font-mono text-[11px] uppercase tracking-[1px] text-lead">
      Sample data: part numbers, specs and prices are unverified placeholders
    </p>
  );
}
