import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { categoryIcon } from '@/lib/category-icons';
import type { MenuGroup } from './MegaMenu';

const extras = [
  { label: 'Brands', href: '/brands' },
  { label: 'Quick order', href: '/quick-order' },
  { label: 'Buying guides', href: '/guides' },
];

/**
 * Blue category bar under the header (desktop). Each group opens a dropdown on
 * hover or keyboard focus, with its subcategories and a "Shop all" link.
 */
export function CategoryBar({ groups }: { groups: (MenuGroup & { slug: string })[] }) {
  return (
    <nav aria-label="Product categories" className="hidden bg-brand text-white lg:block">
      <ul className="container-nv flex items-stretch">
        {groups.map((g) => {
          const Icon = categoryIcon(g.slug);
          return (
            <li key={g.href} className="group relative">
              <Link
                href={g.href}
                className="flex min-h-[48px] items-center gap-2 px-4 text-[15px] font-semibold hover:bg-brand-dark group-focus-within:bg-brand-dark group-hover:bg-brand-dark"
              >
                <Icon size={17} aria-hidden="true" />
                {g.name}
                <ChevronDown size={15} aria-hidden="true" className="opacity-80" />
              </Link>
              <div className="invisible absolute left-0 top-full z-40 w-[560px] rounded-b-panel border border-t-0 border-line bg-white p-5 text-ink opacity-0 shadow-lift transition duration-fast group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <ul className="grid grid-cols-2 gap-1">
                  {g.children.map((c) => {
                    const ChildIcon = categoryIcon(c.href.split('/').pop() ?? '');
                    return (
                      <li key={c.href}>
                        <Link
                          href={c.href}
                          className="flex min-h-[40px] items-center gap-3 rounded-ctl px-2 text-[15px] hover:bg-row-hover hover:text-brand"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-ctl bg-brand-soft text-brand">
                            <ChildIcon size={17} aria-hidden="true" />
                          </span>
                          {c.name}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <Link
                  href={g.href}
                  className="mt-4 inline-flex min-h-[40px] items-center rounded-ctl bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-dark"
                >
                  Shop all {g.name.toLowerCase()}
                </Link>
              </div>
            </li>
          );
        })}
        <li aria-hidden="true" className="mx-2 my-3 w-px bg-white/25" />
        {extras.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="flex min-h-[48px] items-center px-4 text-[15px] font-medium hover:bg-brand-dark"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
