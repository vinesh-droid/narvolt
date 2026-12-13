import type { Metadata } from 'next';
import Link from 'next/link';
import { account, jobLists, orders, quotes } from '@/data/account';
import { brandName, getProductById } from '@/lib/catalog';
import { formatAUD } from '@/lib/money';
import { formatDate } from '@/lib/format';
import { AddLinesButton } from '@/components/account/AddLinesButton';
import { Pill } from '@/components/ui/StockPill';

export const metadata: Metadata = { title: 'My account', robots: { index: false } };

const nav = [
  ['overview', 'Overview'],
  ['orders', 'Orders'],
  ['invoices', 'Invoices & statements'],
  ['quotes', 'Quotes'],
  ['job-lists', 'Job lists'],
  ['users', 'Users & permissions'],
  ['addresses', 'Addresses'],
  ['brands', 'Approved brands'],
] as const;

const statusTone = {
  Processing: 'lead-time',
  Dispatched: 'lead-time',
  Delivered: 'in-stock',
  Backordered: 'error',
} as const;

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-24 text-2xl tracking-[-0.5px]">
      {children}
    </h2>
  );
}

export default function AccountPage() {
  const openOrders = orders.filter((o) => o.status !== 'Delivered').length;
  const openQuotes = quotes.filter((q) => q.status === 'Open').length;
  const kpis = [
    { label: 'Open orders', value: String(openOrders) },
    { label: 'Balance due', value: formatAUD(account.balanceDue) },
    { label: 'Open quotes', value: String(openQuotes) },
    { label: 'Credit available', value: formatAUD(account.creditLimit - account.balanceDue) },
  ];

  return (
    <div className="container-nv pb-24 pt-8">
      <p className="rounded-ctl bg-lead-bg px-4 py-2 text-sm text-lead">
        Demo account: sign-in isn&apos;t connected yet, so this shows sample data.
      </p>
      <div className="mt-6 grid gap-8 lg:grid-cols-[240px_1fr]">
        <nav aria-label="Account" className="lg:sticky lg:top-[88px] lg:self-start">
          <p className="font-semibold">{account.company}</p>
          <p className="font-mono text-[13px] text-steel">{account.accountNo}</p>
          <ul className="mt-4 flex gap-1 overflow-x-auto lg:flex-col">
            {nav.map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="flex min-h-tap items-center whitespace-nowrap rounded-ctl px-3 text-[15px] font-medium hover:bg-white hover:text-eyebrow"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-12">
          <section aria-labelledby="overview">
            <h1 id="overview" className="scroll-mt-24 text-[34px] tracking-[-1px]">
              Good to see you, {account.contact.split(' ')[0]}
            </h1>
            <dl className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
              {kpis.map((k) => (
                <div key={k.label} className="card p-5">
                  <dt className="eyebrow">{k.label}</dt>
                  <dd className="price mt-2 font-display text-[28px] font-bold tracking-[-0.8px]">
                    {k.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="orders">
            <H2 id="orders">Recent orders</H2>
            <div className="card mt-4 overflow-x-auto">
              <table className="w-full min-w-[680px] text-[15px]">
                <thead>
                  <tr className="border-b border-line text-left font-mono text-[11px] uppercase tracking-[1px] text-steel">
                    <th scope="col" className="px-4 py-3 font-medium">
                      Order
                    </th>
                    <th scope="col" className="px-3 py-3 font-medium">
                      Date
                    </th>
                    <th scope="col" className="px-3 py-3 font-medium">
                      PO
                    </th>
                    <th scope="col" className="px-3 py-3 font-medium">
                      Status
                    </th>
                    <th scope="col" className="px-3 py-3 text-right font-medium">
                      Total inc GST
                    </th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr
                      key={o.number}
                      className="border-b border-line last:border-0 hover:bg-row-hover"
                    >
                      <td className="px-4 py-3 font-mono text-[14px]">{o.number}</td>
                      <td className="px-3 py-3">{formatDate(o.date)}</td>
                      <td className="px-3 py-3 font-mono text-[14px]">{o.po}</td>
                      <td className="px-3 py-3">
                        <Pill tone={statusTone[o.status]}>{o.status}</Pill>
                      </td>
                      <td className="price px-3 py-3 text-right">{formatAUD(o.total)}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <a
                            href="#invoices"
                            className="link inline-flex min-h-[36px] items-center text-sm"
                          >
                            Invoice
                          </a>
                          <AddLinesButton lines={o.lines} label="Reorder" />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="invoices">
            <H2 id="invoices">Invoices & statements</H2>
            <p className="mt-2 text-steel">
              Terms: {account.terms}. Invoice and statement PDFs appear here once the accounting
              system is connected.
            </p>
          </section>

          <section aria-labelledby="quotes">
            <H2 id="quotes">Quotes</H2>
            <ul className="card mt-4 divide-y divide-line">
              {quotes.map((q) => (
                <li key={q.number} className="flex flex-wrap items-center gap-4 px-4 py-3">
                  <span className="font-mono text-[14px]">{q.number}</span>
                  <span className="text-steel">{formatDate(q.date)}</span>
                  <Pill tone={q.status === 'Open' ? 'in-stock' : 'order-in'}>{q.status}</Pill>
                  <span className="price ml-auto font-semibold">{formatAUD(q.total)} ex GST</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="job-lists">
            <H2 id="job-lists">Saved job lists</H2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {jobLists.map((j) => (
                <div key={j.id} className="card p-5">
                  <h3 className="text-lg tracking-[-0.3px]">{j.name}</h3>
                  <ul className="mt-3 space-y-1 text-sm">
                    {j.lines.map((l) => {
                      const p = getProductById(l.productId);
                      return p ? (
                        <li key={l.productId} className="flex justify-between gap-3">
                          <Link href={`/p/${p.slug}`} className="font-mono hover:text-eyebrow">
                            {p.mfrPartNo}
                          </Link>
                          <span className="price text-steel">× {l.qty}</span>
                        </li>
                      ) : null;
                    })}
                  </ul>
                  <div className="mt-4">
                    <AddLinesButton lines={j.lines} label="Add all to cart" variant="primary" />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="users">
            <H2 id="users">Users & permissions</H2>
            <ul className="card mt-4 divide-y divide-line">
              {account.users.map((u) => (
                <li
                  key={u.email}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                >
                  <span>
                    <span className="font-semibold">{u.name}</span>{' '}
                    <span className="text-steel">{u.email}</span>
                  </span>
                  <span className="text-sm">{u.role}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="addresses">
            <H2 id="addresses">Addresses</H2>
            <ul className="mt-4 grid gap-4 md:grid-cols-2">
              {account.addresses.map((a) => (
                <li key={a.label} className="card p-5">
                  <p className="eyebrow">{a.label}</p>
                  <p className="mt-1">{a.lines.join(', ')}</p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="brands">
            <H2 id="brands">Approved brands</H2>
            <p className="mt-1 text-steel">
              Buyers on this account can only order these brands without approval.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {account.approvedBrands.map((b) => (
                <li
                  key={b}
                  className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold"
                >
                  {brandName(b)}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
