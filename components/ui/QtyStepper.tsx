'use client';
import { Minus, Plus } from 'lucide-react';
import clsx from 'clsx';

interface Props {
  value: number;
  onChange: (qty: number) => void;
  label: string;
  min?: number;
  className?: string;
}

export function QtyStepper({ value, onChange, label, min = 1, className }: Props) {
  const set = (n: number) => onChange(Math.max(min, Math.min(9999, Number.isFinite(n) ? n : min)));
  return (
    <div
      className={clsx(
        'inline-flex items-stretch rounded-ctl border border-line bg-white',
        className,
      )}
    >
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        className="flex min-h-tap min-w-tap items-center justify-center rounded-l-ctl hover:bg-ink/5 disabled:opacity-40"
        onClick={() => set(value - 1)}
        disabled={value <= min}
      >
        <Minus size={16} aria-hidden="true" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        aria-label={label}
        min={min}
        value={value}
        onChange={(e) => set(parseInt(e.target.value, 10))}
        className="price w-14 border-x border-line text-center text-[15px] font-semibold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        type="button"
        aria-label={`Increase ${label}`}
        className="flex min-h-tap min-w-tap items-center justify-center rounded-r-ctl hover:bg-ink/5"
        onClick={() => set(value + 1)}
      >
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
