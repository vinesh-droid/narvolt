import type { Brand } from '@/types/catalog';

export const brands: Brand[] = [
  {
    slug: 'abb',
    name: 'ABB',
    intro:
      'Low-voltage protection, motor control and drives used across Australian switchboards and machine panels.',
    ranges: [
      {
        name: 'S200 MCBs',
        desc: 'DIN-rail miniature circuit breakers, 1–4 poles.',
        categorySlug: 'mcb',
      },
      {
        name: 'DS201 RCBOs',
        desc: 'Single-module RCBOs for final sub-circuits.',
        categorySlug: 'rcbo-rcd',
      },
      {
        name: 'MS132 MPCBs',
        desc: 'Compact manual motor starters up to 32 A.',
        categorySlug: 'mpcb',
      },
    ],
  },
  {
    slug: 'schneider-electric',
    name: 'Schneider Electric',
    intro: 'Distribution, motor control and automation ranges, including Acti9 and TeSys.',
    ranges: [
      {
        name: 'Acti9 iC60N',
        desc: 'Modular MCBs for commercial and industrial boards.',
        categorySlug: 'mcb',
      },
      {
        name: 'Acti9 RCBOs',
        desc: 'Earth-leakage protection with overcurrent trip.',
        categorySlug: 'rcbo-rcd',
      },
      {
        name: 'TeSys D',
        desc: 'AC-3 contactors from 9 A with AC and DC coils.',
        categorySlug: 'contactors',
      },
    ],
  },
  {
    slug: 'siemens',
    name: 'Siemens',
    intro: 'SIRIUS motor control and SIMATIC automation for machine builders and process plant.',
    ranges: [
      {
        name: 'SIRIUS 3RV2',
        desc: 'Motor starter protectors in S00 and S0 frames.',
        categorySlug: 'mpcb',
      },
    ],
  },
  {
    slug: 'eaton',
    name: 'Eaton',
    intro: 'Circuit protection, motor control and power distribution products.',
    ranges: [],
  },
  {
    slug: 'phoenix-contact',
    name: 'Phoenix Contact',
    intro: 'Terminal blocks, power supplies and interface relays for control cabinets.',
    ranges: [
      {
        name: 'UT terminals',
        desc: 'Screw-clamp feed-through and earth terminals.',
        categorySlug: 'terminals',
      },
      {
        name: 'QUINT power',
        desc: 'DIN-rail power supplies with diagnostics.',
        categorySlug: 'power-supplies',
      },
      {
        name: 'PLC-INTERFACE',
        desc: 'Slim relay modules for PLC outputs.',
        categorySlug: 'relays-timers',
      },
    ],
  },
  {
    slug: 'weidmuller',
    name: 'Weidmuller',
    intro: 'Terminal blocks, markers and cabinet connectivity.',
    ranges: [
      {
        name: 'W-Series WDU',
        desc: 'Screw-connection feed-through terminals.',
        categorySlug: 'terminals',
      },
    ],
  },
  {
    slug: 'omron',
    name: 'Omron',
    intro: 'Relays, sensing, safety and machine automation.',
    ranges: [
      {
        name: 'MY and G2RV relays',
        desc: 'Plug-in and slim relays for control circuits.',
        categorySlug: 'relays-timers',
      },
    ],
  },
  {
    slug: 'mean-well',
    name: 'Mean Well',
    intro: 'Switch-mode power supplies, including the SDR DIN-rail series.',
    ranges: [
      {
        name: 'SDR series',
        desc: 'Slim DIN-rail 24 V supplies from 75 W to 480 W.',
        categorySlug: 'power-supplies',
      },
    ],
  },
  {
    slug: 'rittal',
    name: 'Rittal',
    intro: 'Enclosures, climate control and power distribution.',
    ranges: [],
  },
  {
    slug: 'clipsal',
    name: 'Clipsal',
    intro: 'Electrical accessories and distribution products.',
    ranges: [],
  },
];
