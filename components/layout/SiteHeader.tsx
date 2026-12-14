import Link from 'next/link';
import { Phone, User } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { CartButton } from '@/components/cart/CartButton';
import { SearchCombobox } from '@/components/search/SearchCombobox';
import { categoryHref, menu } from '@/lib/catalog';
import { site } from '@/lib/site';
import { CategoryBar } from './CategoryBar';
import { MobileNav } from './MobileNav';

const mobileLinks = [
  { label: 'Brands', href: '/brands' },
  { label: 'Quick order', href: '/quick-order' },
  { label: 'Buying guides', href: '/guides' },
  { label: 'Sign in', href: '/trade-account' },
  { label: 'Contact', href: '/contact' },
];

export function SiteHeader() {
  const groups = menu().map(({ group, children }) => ({
    slug: group.slug,
    name: group.name,
    href: categoryHref(group.slug),
    children: children.map((c) => ({ name: c.name, href: categoryHref(c.slug) })),
  }));

  return (
    <header className="sticky top-0 z-30 bg-white shadow-[0_1px_0_rgb(var(--c-line-rgb))]">
      <div className="container-nv flex min-h-[76px] flex-wrap items-center gap-x-4 gap-y-2 py-3 lg:flex-nowrap">
        <MobileNav groups={groups} links={mobileLinks} />
        <Link href="/" aria-label="narvolt electrical, home" className="shrink-0 rounded-ctl">
          <Logo variant="light" />
        </Link>
        <SearchCombobox
          variant="header"
          className="order-last w-full lg:order-none lg:mx-6 lg:max-w-[640px] lg:flex-1"
        />
        <div className="ml-auto flex items-center gap-1">
          <a
            href="tel:"
            className="hidden min-h-tap items-center gap-2.5 rounded-ctl px-3 hover:bg-brand-soft xl:flex"
          >
            <Phone size={22} aria-hidden="true" className="text-brand" />
            <span className="flex flex-col leading-tight">
              <span className="text-xs text-steel">Talk to a person</span>
              <span className="text-[15px] font-bold">{site.phone}</span>
            </span>
          </a>
          <Link
            href="/trade-account"
            className="flex min-h-tap items-center gap-2.5 rounded-ctl px-3 hover:bg-brand-soft"
          >
            <User size={22} aria-hidden="true" className="text-brand" />
            <span className="hidden flex-col leading-tight sm:flex">
              <span className="text-xs text-steel">Sign in or</span>
              <span className="text-[15px] font-bold">Trade account</span>
            </span>
            <span className="sr-only sm:hidden">Sign in</span>
          </Link>
          <CartButton />
        </div>
      </div>
      <CategoryBar groups={groups} />
    </header>
  );
}
