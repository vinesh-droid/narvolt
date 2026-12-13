import Link from 'next/link';
import { User } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { CartButton } from '@/components/cart/CartButton';
import { categoryHref, menu } from '@/lib/catalog';
import { HeaderSearch } from './HeaderSearch';
import { MegaMenu, type MenuGroup } from './MegaMenu';
import { MobileNav } from './MobileNav';

const links = [
  { label: 'Brands', href: '/brands' },
  { label: 'Quick order', href: '/quick-order' },
  { label: 'Explore a panel', href: '/explore' },
  { label: 'Selection guides', href: '/guides' },
];

export function SiteHeader() {
  const groups: MenuGroup[] = menu().map(({ group, children }) => ({
    name: group.name,
    href: categoryHref(group.slug),
    children: children.map((c) => ({ name: c.name, href: categoryHref(c.slug) })),
  }));

  return (
    <header className="sticky top-0 z-30 bg-ink">
      <div className="container-nv flex min-h-[68px] items-center gap-3">
        <MobileNav
          groups={groups}
          links={[
            ...links,
            { label: 'Sign in', href: '/trade-account' },
            { label: 'Contact', href: '/contact' },
          ]}
        />
        <Link href="/" aria-label="narvolt electrical, home" className="shrink-0 rounded-ctl">
          <Logo variant="dark" />
        </Link>
        <nav aria-label="Main" className="ml-4 hidden items-center lg:flex">
          <MegaMenu groups={groups} />
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="inline-flex min-h-tap items-center whitespace-nowrap rounded-ctl px-3 text-[15px] font-medium text-on-dark hover:bg-white/10 hover:text-white"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex flex-1 items-center justify-end gap-1">
          <HeaderSearch />
          <span aria-hidden="true" className="mx-2 hidden h-6 w-px bg-white/15 lg:block" />
          <Link
            href="/trade-account"
            className="hidden min-h-tap items-center gap-2 rounded-ctl px-3 text-[15px] font-medium text-on-dark hover:bg-white/10 hover:text-white sm:inline-flex"
          >
            <User size={18} aria-hidden="true" />
            Sign in
          </Link>
          <CartButton />
        </div>
      </div>
    </header>
  );
}
