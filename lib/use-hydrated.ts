'use client';
import { useEffect, useState } from 'react';

/** True after the first client render. Use it before showing saved cart data,
 *  so the server HTML and the first browser render match. */
export function useHydrated(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}
