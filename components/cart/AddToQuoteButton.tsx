'use client';
import { Check, FileText } from 'lucide-react';
import clsx from 'clsx';
import { useState } from 'react';
import { buttonClass } from '@/components/ui/Button';
import { useQuote } from '@/store/quote';
import { useUi } from '@/store/ui';

interface Props {
  productId: string;
  title: string;
  qty?: number;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  variant?: 'primary' | 'outline';
  className?: string;
}

/** For "Price on request" products: adds the line to the quote list instead of the cart. */
export function AddToQuoteButton({
  productId,
  title,
  qty = 1,
  size = 'md',
  label = 'Add to quote',
  variant = 'outline',
  className,
}: Props) {
  const add = useQuote((s) => s.add);
  const say = useUi((s) => s.say);
  const [added, setAdded] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        add({ productId, qty });
        setAdded(true);
        say(`Added ${qty} × ${title} to your quote list`);
      }}
      className={clsx(buttonClass(variant, size, className), added && '!border-ok !text-ok')}
      aria-label={added ? `${title} is in your quote list` : `${label}: ${title}`}
    >
      {added ? <Check size={16} aria-hidden="true" /> : <FileText size={16} aria-hidden="true" />}
      {added ? 'In quote list' : label}
    </button>
  );
}
