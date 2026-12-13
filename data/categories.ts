import type { Category } from '@/types/catalog';

const brandFacet = { key: 'brand', label: 'Brand', type: 'checkbox' } as const;

/** Top-level groups (also the mega menu columns) and their subcategories. */
export const categories: Category[] = [
  // ── Protection & switching ──────────────────────────────────────────
  {
    slug: 'circuit-protection',
    name: 'Protection & switching',
    facets: [brandFacet],
    intro:
      'Breakers, RCDs, fuses, isolators and surge protection for distribution and control panels.',
  },
  {
    slug: 'mcb',
    name: 'MCBs',
    parentSlug: 'circuit-protection',
    guideSlug: 'mcb-rcbo-or-mccb',
    intro:
      'Miniature circuit breakers for final sub-circuits and control circuits. Filter by poles, rated current, trip curve and breaking capacity.',
    facets: [
      brandFacet,
      { key: 'poles', label: 'Poles', type: 'chips' },
      { key: 'current', label: 'Rated current (In)', type: 'select' },
      { key: 'curve', label: 'Trip curve', type: 'chips' },
      { key: 'icn', label: 'Breaking capacity', type: 'chips' },
    ],
  },
  {
    slug: 'rcbo-rcd',
    name: 'RCBOs & RCDs',
    parentSlug: 'circuit-protection',
    guideSlug: 'mcb-rcbo-or-mccb',
    intro: 'Combined overcurrent and earth-leakage protection for final sub-circuits.',
    facets: [
      brandFacet,
      { key: 'current', label: 'Rated current (In)', type: 'select' },
      { key: 'sensitivity', label: 'Sensitivity', type: 'chips' },
      { key: 'rcdType', label: 'RCD type', type: 'chips' },
    ],
  },
  { slug: 'mccb', name: 'MCCBs', parentSlug: 'circuit-protection', facets: [brandFacet] },
  { slug: 'acb', name: 'ACBs', parentSlug: 'circuit-protection', facets: [brandFacet] },
  {
    slug: 'fuses',
    name: 'Fuses & fuse gear',
    parentSlug: 'circuit-protection',
    facets: [brandFacet],
  },
  {
    slug: 'isolators',
    name: 'Isolators & switches',
    parentSlug: 'circuit-protection',
    facets: [brandFacet],
  },
  {
    slug: 'surge-protection',
    name: 'Surge protection',
    parentSlug: 'circuit-protection',
    facets: [brandFacet],
  },

  // ── Motor control & drives ──────────────────────────────────────────
  {
    slug: 'motor-control',
    name: 'Motor control & drives',
    facets: [brandFacet],
    intro: 'Contactors, motor protection, drives and soft starters for motor circuits.',
  },
  {
    slug: 'contactors',
    name: 'Contactors & overloads',
    parentSlug: 'motor-control',
    intro: 'AC-3 rated contactors for motor switching. Check coil voltage before ordering.',
    facets: [
      brandFacet,
      { key: 'current', label: 'AC-3 current', type: 'select' },
      { key: 'coil', label: 'Coil voltage', type: 'chips' },
    ],
  },
  {
    slug: 'mpcb',
    name: 'MPCBs',
    parentSlug: 'motor-control',
    intro: 'Motor protection circuit breakers with adjustable thermal setting and magnetic trip.',
    facets: [brandFacet, { key: 'range', label: 'Setting range', type: 'select' }],
  },
  { slug: 'vsd', name: 'VSDs', parentSlug: 'motor-control', facets: [brandFacet] },
  {
    slug: 'soft-starters',
    name: 'Soft starters',
    parentSlug: 'motor-control',
    facets: [brandFacet],
  },
  {
    slug: 'servo-motion',
    name: 'Servo & motion',
    parentSlug: 'motor-control',
    facets: [brandFacet],
  },
  { slug: 'motors', name: 'Motors & gearboxes', parentSlug: 'motor-control', facets: [brandFacet] },

  // ── Automation & control ────────────────────────────────────────────
  {
    slug: 'automation',
    name: 'Automation & control',
    facets: [brandFacet],
    intro: 'Controllers, I/O, networking, sensing and safety for machines and process plant.',
  },
  { slug: 'plc-io', name: 'PLCs & I/O', parentSlug: 'automation', facets: [brandFacet] },
  { slug: 'hmi', name: 'HMIs & industrial PCs', parentSlug: 'automation', facets: [brandFacet] },
  {
    slug: 'networking',
    name: 'Industrial networking',
    parentSlug: 'automation',
    facets: [brandFacet],
  },
  { slug: 'sensors', name: 'Sensors & IO-Link', parentSlug: 'automation', facets: [brandFacet] },
  {
    slug: 'machine-safety',
    name: 'Machine safety',
    parentSlug: 'automation',
    facets: [brandFacet],
  },
  {
    slug: 'relays-timers',
    name: 'Relays, timers & monitoring',
    parentSlug: 'automation',
    intro: 'Plug-in and slim interface relays for control circuits.',
    facets: [
      brandFacet,
      { key: 'coil', label: 'Coil voltage', type: 'chips' },
      { key: 'contacts', label: 'Contacts', type: 'chips' },
    ],
  },
  { slug: 'pneumatics', name: 'Pneumatics', parentSlug: 'automation', facets: [brandFacet] },

  // ── Panel build ─────────────────────────────────────────────────────
  {
    slug: 'panel-build',
    name: 'Panel build',
    facets: [brandFacet],
    intro: 'Everything that goes into the enclosure around the control gear.',
  },
  {
    slug: 'enclosures',
    name: 'Enclosures & climate',
    parentSlug: 'panel-build',
    facets: [brandFacet],
  },
  {
    slug: 'terminals',
    name: 'Terminals & DIN rail',
    parentSlug: 'panel-build',
    intro: 'Screw and push-in terminal blocks, earth terminals and accessories.',
    facets: [
      brandFacet,
      { key: 'csa', label: 'Cross-section', type: 'chips' },
      { key: 'kind', label: 'Type', type: 'chips' },
    ],
  },
  {
    slug: 'power-supplies',
    name: 'Power supplies',
    parentSlug: 'panel-build',
    intro: 'DIN-rail switch-mode power supplies for 24 V DC control circuits.',
    facets: [
      brandFacet,
      { key: 'power', label: 'Output power', type: 'select' },
      { key: 'voltage', label: 'Output voltage', type: 'chips' },
    ],
  },
  {
    slug: 'pilot-devices',
    name: 'Pilot devices & signalling',
    parentSlug: 'panel-build',
    facets: [brandFacet],
  },
  {
    slug: 'cable-glands-duct',
    name: 'Cable, glands & duct',
    parentSlug: 'panel-build',
    facets: [brandFacet],
  },
  {
    slug: 'metering',
    name: 'Metering & power quality',
    parentSlug: 'panel-build',
    facets: [brandFacet],
  },
];

/** Mega menu column order. */
export const menuGroups = [
  'circuit-protection',
  'motor-control',
  'automation',
  'panel-build',
] as const;
