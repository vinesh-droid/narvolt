import clsx from 'clsx';
import type { FieldError as RHFError } from 'react-hook-form';

/** Label + input wrapper with error text linked by aria-describedby. */
export function Field({
  id,
  label,
  error,
  hint,
  optional,
  children,
  className,
}: {
  id: string;
  label: string;
  error?: RHFError;
  hint?: string;
  optional?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
        {optional && <span className="ml-1 font-normal text-steel">(optional)</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-steel">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm font-medium text-err" role="alert">
          {error.message}
        </p>
      )}
    </div>
  );
}

export function inputProps(id: string, error?: RHFError, extraClass?: string) {
  return {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
    className: clsx('input', extraClass, error && '!border-err'),
  };
}
