import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import { site } from '@/lib/site';

const columns = [
  {
    title: 'Shop',
    links: [
      { label: 'Circuit protection', href: '/c/circuit-protection' },
      { label: 'Motor control', href: '/c/motor-control' },
      { label: 'Drives & motors', href: '/c/drives-motors' },
      { label: 'Automation', href: '/c/automation' },
      { label: 'Enclosures & climate', href: '/c/enclosures-climate' },
      { label: 'Cable & management', href: '/c/cable-management' },
      { label: 'Brands', href: '/brands' },
    ],
  },
  {
    title: 'Trade',
    links: [
      { label: 'Open a trade account', href: '/trade-account' },
      { label: 'My account', href: '/account' },
      { label: 'Quick order & BOM upload', href: '/quick-order' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Contact us', href: '/contact' },
      { label: 'Delivery & pickup', href: '/contact#delivery' },
      { label: 'Returns', href: '/contact#returns' },
      { label: 'Selection guides', href: '/guides' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-ink-deep text-on-dark">
      <div className="container-nv grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo variant="dark" />
          <address className="mt-5 text-sm not-italic leading-6">
            {site.fullName}
            <br />
            {site.address.join(', ')}
            <br />
            ABN {site.abn}
            <br />
            Phone {site.phone} · {site.email}
          </address>
        </div>
        {columns.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="mb-3 font-mono text-xs font-medium uppercase tracking-[1px] text-signal">
              {c.title}
            </h2>
            <ul className="space-y-1 text-sm">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="inline-block py-1.5 hover:text-white hover:underline"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-nv flex flex-wrap justify-between gap-2 py-5 text-xs">
          <p>
            © {new Date().getFullYear()} {site.fullName}. Prices in AUD ex GST unless shown
            otherwise.
          </p>
          <p>Brand names and part numbers belong to their manufacturers.</p>
        </div>
      </div>
    </footer>
  );
}
