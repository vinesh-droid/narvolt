'use client';
import { Menu } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Drawer } from '@/components/ui/Drawer';
import type { MenuGroup } from './MegaMenu';

export function MobileNav({
  groups,
  links,
}: {
  groups: MenuGroup[];
  links: { label: string; href: string }[];
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-tap min-w-tap items-center justify-center rounded-ctl text-white hover:bg-white/10 lg:hidden"
        aria-label="Open menu"
      >
        <Menu size={22} aria-hidden="true" />
      </button>
      <Drawer open={open} onOpenChange={setOpen} title="Menu" side="left">
        <nav aria-label="Mobile" className="p-3">
          <p className="eyebrow px-2 pb-2 pt-1">Products</p>
          {groups.map((g) => (
            <details key={g.href} className="group border-b border-line">
              <summary className="flex min-h-tap cursor-pointer list-none items-center justify-between px-2 font-semibold">
                {g.name}
                <span aria-hidden="true" className="text-steel transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <ul className="pb-2">
                <li>
                  <Link
                    href={g.href}
                    onClick={close}
                    className="flex min-h-tap items-center px-4 text-steel"
                  >
                    All {g.name.toLowerCase()}
                  </Link>
                </li>
                {g.children.map((c) => (
                  <li key={c.href}>
                    <Link
                      href={c.href}
                      onClick={close}
                      className="flex min-h-tap items-center px-4"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
          <ul className="mt-3">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={close}
                  className="flex min-h-tap items-center px-2 font-semibold"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Drawer>
    </>
  );
}
