import { site } from '@/lib/site';

export function UtilityBar() {
  return (
    <div className="bg-ink-deep text-[13px] text-on-dark">
      <div className="container-nv flex min-h-[36px] items-center justify-between gap-4 py-1.5">
        <p className="truncate">
          Trade accounts on 30-day terms
          <span className="hidden sm:inline"> · Pickup or dispatch from St Marys NSW</span>
        </p>
        <p className="shrink-0">
          <span className="hidden sm:inline">Talk to a person: </span>
          <a href="tel:" className="font-semibold text-white hover:text-signal">
            {site.phone}
          </a>
        </p>
      </div>
    </div>
  );
}
