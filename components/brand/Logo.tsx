import clsx from 'clsx';

interface MarkProps {
  variant?: 'dark' | 'light';
  size?: number;
  className?: string;
}

/** The two-bar + bolt mark. "dark" = for dark backgrounds (white bars). */
export function LogoMark({ variant = 'dark', size = 32, className }: MarkProps) {
  const bar = variant === 'dark' ? '#FFFFFF' : '#0B1220';
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" className={className}>
      <rect x="8" y="8" width="10" height="48" rx="1.5" fill={bar} />
      <rect x="46" y="8" width="10" height="48" rx="1.5" fill={bar} />
      <polygon points="18,8 30,8 35,27 42,27 46,56 34,56 29,37 22,37" fill="#FFB020" />
    </svg>
  );
}

interface LogoProps {
  variant?: 'dark' | 'light';
  tagline?: boolean;
  className?: string;
}

export function Logo({ variant = 'dark', tagline = true, className }: LogoProps) {
  return (
    <span className={clsx('inline-flex items-center gap-2.5', className)}>
      <LogoMark variant={variant} size={34} />
      <span className="flex flex-col leading-none">
        <span
          className={clsx(
            'font-display text-[24px] font-bold tracking-[-0.6px]',
            variant === 'dark' ? 'text-white' : 'text-ink',
          )}
        >
          narvolt
        </span>
        {tagline && (
          <span
            className={clsx(
              'mt-1 font-mono text-[9px] font-medium tracking-[2.4px]',
              variant === 'dark' ? 'text-on-dark' : 'text-steel',
            )}
          >
            ELECTRICAL SUPPLIES
          </span>
        )}
      </span>
    </span>
  );
}
