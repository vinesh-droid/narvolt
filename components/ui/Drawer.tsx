'use client';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import clsx from 'clsx';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: React.ReactNode;
  side?: 'right' | 'left';
  dark?: boolean;
}

/** Full-height drawer that slides in from the side over a 45% ink scrim. */
export function Drawer({ open, onOpenChange, title, children, side = 'right', dark }: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="nv-fade fixed inset-0 z-50 bg-[var(--scrim)]" />
        <Dialog.Content
          aria-describedby={undefined}
          className={clsx(
            'fixed top-0 z-50 flex h-[100dvh] w-full max-w-[420px] flex-col shadow-2xl',
            side === 'right' ? 'nv-slide-right right-0' : 'nv-slide-left left-0',
            dark ? 'bg-ink text-white' : 'bg-white text-ink',
          )}
        >
          <div
            className={clsx(
              'flex items-center justify-between border-b px-5 py-3',
              dark ? 'border-white/10' : 'border-line',
            )}
          >
            <Dialog.Title className="font-display text-lg font-bold tracking-[-0.5px]">
              {title}
            </Dialog.Title>
            <Dialog.Close
              className={clsx(
                'flex min-h-tap min-w-tap items-center justify-center rounded-ctl',
                dark ? 'hover:bg-white/10' : 'hover:bg-ink/5',
              )}
              aria-label="Close"
            >
              <X size={20} aria-hidden="true" />
            </Dialog.Close>
          </div>
          <div className="flex-1 overflow-y-auto">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
