export interface GuideMeta {
  slug: string;
  title: string;
  summary: string;
  readMinutes: number;
  /** Categories to shop from the guide sidebar. */
  shop: { label: string; categorySlug: string }[];
}

export const guides: GuideMeta[] = [
  {
    slug: 'mcb-rcbo-or-mccb',
    title: 'MCB, RCBO or MCCB? Choosing the right breaker',
    summary: 'Trip curves, earth-leakage types and breaking capacity, in one page.',
    readMinutes: 6,
    shop: [
      { label: 'MCBs', categorySlug: 'mcb' },
      { label: 'RCBOs & RCDs', categorySlug: 'rcbo-rcd' },
      { label: 'MCCBs', categorySlug: 'mccb' },
    ],
  },
  {
    slug: 'sizing-a-contactor',
    title: 'Sizing a contactor for motor duty',
    summary: 'AC-3 ratings, coil voltage and pairing with a motor protection breaker.',
    readMinutes: 4,
    shop: [
      { label: 'Contactors & overloads', categorySlug: 'contactors' },
      { label: 'MPCBs', categorySlug: 'mpcb' },
    ],
  },
  {
    slug: 'choosing-a-24vdc-power-supply',
    title: 'Choosing a 24 V DC power supply',
    summary: 'Load budgets, headroom and when to add a buffer or UPS module.',
    readMinutes: 4,
    shop: [{ label: 'Power supplies', categorySlug: 'power-supplies' }],
  },
];

export function getGuide(slug: string): GuideMeta | undefined {
  return guides.find((g) => g.slug === slug);
}
