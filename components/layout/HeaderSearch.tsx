'use client';
import { usePathname } from 'next/navigation';
import { SearchCombobox } from '@/components/search/SearchCombobox';

/** Compact search field shown in the header on every page except Home. */
export function HeaderSearch() {
  const pathname = usePathname();
  if (pathname === '/') return null;
  return <SearchCombobox variant="compact" className="hidden max-w-[360px] flex-1 md:block" />;
}
