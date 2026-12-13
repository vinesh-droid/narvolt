import type { JobList, Order, Quote } from '@/types/commerce';

/** Mock signed-in trade account for the dashboard demo. */
export const account = {
  company: 'Demo Panel Builders Pty Ltd',
  accountNo: 'NV-T00123',
  contact: 'Alex Morgan',
  terms: '30 days from end of month',
  creditLimit: 2500000, // cents
  balanceDue: 418250,
  users: [
    { name: 'Alex Morgan', email: 'alex@example.com', role: 'Admin' },
    { name: 'Jordan Lee', email: 'jordan@example.com', role: 'Buyer (orders up to $5,000)' },
    { name: 'Priya Shah', email: 'priya@example.com', role: 'Accounts (invoices only)' },
  ],
  addresses: [
    { label: 'Workshop', lines: ['[ADDRESS]'] },
    { label: 'Site: Plant 2 upgrade', lines: ['[ADDRESS]'] },
  ],
  approvedBrands: ['abb', 'schneider-electric', 'phoenix-contact', 'mean-well', 'omron'],
};

export const orders: Order[] = [
  {
    number: 'NV0004821',
    date: '2026-12-10',
    po: 'PO-7781',
    status: 'Processing',
    total: 126489,
    lines: [
      { productId: 'abb-s201-c16', qty: 40 },
      { productId: 'sch-lc1d09bd', qty: 6 },
    ],
  },
  {
    number: 'NV0004790',
    date: '2026-12-04',
    po: 'PO-7764',
    status: 'Dispatched',
    total: 54208,
    lines: [{ productId: 'mw-sdr-120-24', qty: 4 }],
  },
  {
    number: 'NV0004702',
    date: '2026-11-21',
    po: 'PO-7720',
    status: 'Delivered',
    total: 238052,
    lines: [
      { productId: 'sie-3rv2011-1ea10', qty: 10 },
      { productId: 'phx-3044102', qty: 200 },
    ],
  },
  {
    number: 'NV0004655',
    date: '2026-11-12',
    po: 'PO-7698',
    status: 'Delivered',
    total: 18689,
    lines: [{ productId: 'omron-my2n-gs-24dc', qty: 15 }],
  },
];

export const quotes: Quote[] = [
  { number: 'Q-10233', date: '2026-12-08', status: 'Open', total: 1245000 },
  { number: 'Q-10219', date: '2026-11-30', status: 'Open', total: 389900 },
  { number: 'Q-10180', date: '2026-10-28', status: 'Expired', total: 92000 },
];

export const jobLists: JobList[] = [
  {
    id: 'mcc-standard',
    name: 'Standard MCC bucket (DOL 4 kW)',
    lines: [
      { productId: 'sie-3rv2011-1ha10', qty: 1 },
      { productId: 'sch-lc1d09bd', qty: 1 },
      { productId: 'omron-my2n-gs-24dc', qty: 2 },
      { productId: 'phx-3044102', qty: 12 },
    ],
  },
  {
    id: 'control-psu',
    name: 'Control supply kit',
    lines: [
      { productId: 'mw-sdr-240-24', qty: 1 },
      { productId: 'abb-s201-c10', qty: 2 },
      { productId: 'phx-1201442', qty: 4 },
    ],
  },
];
