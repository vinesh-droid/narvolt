'use client';
import * as Popover from '@radix-ui/react-popover';
import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export interface MenuGroup {
  name: string;
  href: string;
  children: { name: string; href: string }[];
}

/** "Products" button that drops a 4-column menu. Esc closes; Tab moves through links. */
export function MegaMenu({ groups }: { groups: MenuGroup[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger className="inline-flex min-h-tap items-center gap-1 rounded-ctl px-3 text-[15px] font-semibold text-white hover:bg-white/10 data-[state=open]:bg-white/10">
        Products
        <ChevronDown
          size={16}
          aria-hidden="true"
          className="transition duration-base data-[state=open]:rotate-180"
        />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={10}
          collisionPadding={16}
          className="nv-drop z-40 w-[min(1240px,calc(100vw-32px))] rounded-panel border border-line bg-white p-6 shadow-lift"
        >
          <nav
            aria-label="Product categories"
            className="grid max-h-[70vh] grid-cols-5 gap-x-6 gap-y-5 overflow-y-auto"
          >
            {groups.map((g) => (
              <div key={g.href}>
                <Link
                  href={g.href}
                  onClick={() => setOpen(false)}
                  className="eyebrow mb-3 block hover:underline"
                >
                  {g.name}
                </Link>
                <ul className="space-y-0.5">
                  {g.children.map((c) => (
                    <li key={c.href}>
                      <Link
                        href={c.href}
                        onClick={() => setOpen(false)}
                        className="block rounded-md px-2 py-1 text-[14px] text-ink hover:bg-row-hover hover:text-eyebrow"
                      >
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
