'use client';
import { useUi } from '@/store/ui';

/** Screen-reader announcements for cart and quantity changes. */
export function LiveRegion() {
  const message = useUi((s) => s.announce);
  return (
    <div aria-live="polite" role="status" className="sr-only">
      {message}
    </div>
  );
}
