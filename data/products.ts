import type { Download, Product, Spec, StockLevel } from '@/types/catalog';

/*
 * SAMPLE SEED CATALOGUE
 * Part numbers, specs and prices are illustrative only (verified: false).
 * Replace with manufacturer-checked data before going live.
 */

type Seed = {
  id: string;
  brand: string;
  series: string;
  mfr: string;
  title: string;
  description: string;
  cat: string;
  specs: [key: string, label: string, value: string, unit?: string][];
  /** Price for qty 1, in dollars ex GST (sample). */
  price: number;
  stMarys: number;
  supplier: number;
  accessories?: string[];
  alternatives?: string[];
  popularity?: number;
};

const downloads: Download[] = [
  { label: 'Datasheet', type: 'datasheet', url: '' },
  { label: 'CAD model (STEP)', type: 'cad', url: '' },
  { label: 'Declaration of conformity', type: 'doc', url: '' },
  { label: 'Installation guide', type: 'install', url: '' },
];

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

const brandShort: Record<string, string> = {
  abb: 'abb',
  'schneider-electric': 'schneider',
  siemens: 'siemens',
  'phoenix-contact': 'phoenix',
  weidmuller: 'weidmuller',
  omron: 'omron',
  'mean-well': 'meanwell',
  clipsal: 'clipsal',
};

let codeSeq = 100100;

function make(s: Seed): Product {
  const cents = Math.round(s.price * 100);
  const specs: Spec[] = s.specs.map(([key, label, value, unit]) => ({ key, label, value, unit }));
  const stock: StockLevel[] = [
    { location: 'St Marys warehouse', qty: s.stMarys },
    { location: 'Supplier', qty: s.supplier },
  ];
  return {
    id: s.id,
    slug: `${brandShort[s.brand] ?? s.brand}-${slugify(s.mfr)}`,
    brand: s.brand,
    series: s.series,
    mfrPartNo: s.mfr,
    narvoltCode: `NV-${codeSeq++}`,
    title: s.title,
    description: s.description,
    categorySlug: s.cat,
    specs,
    price: cents,
    priceBreaks: [
      { minQty: 1, price: cents },
      { minQty: 10, price: Math.round(cents * 0.95) },
      { minQty: 50, price: Math.round(cents * 0.9) },
    ],
    stock,
    leadTimeDays: null,
    images: [],
    downloads,
    accessories: s.accessories ?? [],
    alternatives: s.alternatives ?? [],
    verified: false,
    popularity: s.popularity,
  };
}

// ── MCBs ──────────────────────────────────────────────────────────────
const mcb = (
  id: string,
  brand: string,
  series: string,
  mfr: string,
  poles: number,
  amps: number,
  curve: 'B' | 'C' | 'D',
  icn: string,
  price: number,
  stMarys: number,
  extra: Partial<Seed> = {},
): Seed => ({
  id,
  brand,
  series,
  mfr,
  title: `${series} MCB ${poles}P ${amps} A ${curve} curve ${icn}`,
  description: `${poles}-pole miniature circuit breaker, ${amps} A rated current, type ${curve} trip characteristic, ${icn} breaking capacity. DIN-rail mount, ${poles * 17.5} mm wide.`,
  cat: 'mcb',
  specs: [
    ['poles', 'Poles', `${poles}P`],
    ['current', 'Rated current (In)', `${amps}`, 'A'],
    ['curve', 'Trip curve', curve],
    ['icn', 'Breaking capacity (Icn)', icn],
    ['voltage', 'Rated voltage', poles === 1 ? '230' : '400', 'V AC'],
    ['width', 'Width', `${poles * 17.5}`, 'mm'],
    ['standard', 'Standard', 'AS/NZS 60898.1'],
  ],
  price,
  stMarys,
  supplier: 200,
  ...extra,
});

const seeds: Seed[] = [
  mcb('abb-s201-c10', 'abb', 'ABB S200', 'S201-C10', 1, 10, 'C', '6 kA', 18.9, 140),
  mcb('abb-s201-c16', 'abb', 'ABB S200', 'S201-C16', 1, 16, 'C', '6 kA', 18.9, 320, {
    alternatives: ['sch-a9f74116'],
    popularity: 98,
  }),
  mcb('abb-s201-c20', 'abb', 'ABB S200', 'S201-C20', 1, 20, 'C', '6 kA', 19.4, 85),
  mcb('abb-s201-b16', 'abb', 'ABB S200', 'S201-B16', 1, 16, 'B', '6 kA', 19.4, 40),
  mcb('abb-s201-d16', 'abb', 'ABB S200', 'S201-D16', 1, 16, 'D', '6 kA', 31.5, 0),
  mcb('abb-s203-c16', 'abb', 'ABB S200', 'S203-C16', 3, 16, 'C', '6 kA', 69.0, 36),
  mcb('abb-s203-c32', 'abb', 'ABB S200', 'S203-C32', 3, 32, 'C', '6 kA', 74.5, 12, {
    alternatives: ['sch-a9f74332'],
  }),
  mcb(
    'sch-a9f74116',
    'schneider-electric',
    'Acti9 iC60N',
    'A9F74116',
    1,
    16,
    'C',
    '10 kA',
    22.8,
    210,
    {
      alternatives: ['abb-s201-c16'],
      popularity: 80,
    },
  ),
  mcb(
    'sch-a9f74316',
    'schneider-electric',
    'Acti9 iC60N',
    'A9F74316',
    3,
    16,
    'C',
    '10 kA',
    82.0,
    18,
  ),
  mcb(
    'sch-a9f74332',
    'schneider-electric',
    'Acti9 iC60N',
    'A9F74332',
    3,
    32,
    'C',
    '10 kA',
    88.6,
    0,
    {
      alternatives: ['abb-s203-c32'],
    },
  ),

  // ── RCBOs ───────────────────────────────────────────────────────────
  ...(
    [
      ['abb-ds201-c16-a30', 'abb', 'ABB DS201', 'DS201-C16-A30', 16, 'A', 74.0, 60],
      ['abb-ds201-c20-a30', 'abb', 'ABB DS201', 'DS201-C20-A30', 20, 'A', 74.0, 28],
      ['sch-a9d31616', 'schneider-electric', 'Acti9', 'A9D31616', 16, 'A', 79.5, 44],
      ['clipsal-4rc216-30', 'clipsal', 'Clipsal RCBO', '4RC216/30', 16, 'AC', 59.9, 0],
    ] as const
  ).map(([id, brand, series, mfr, amps, type, price, stMarys]): Seed => ({
    id,
    brand,
    series,
    mfr,
    title: `${series} RCBO 1P+N ${amps} A C curve 30 mA type ${type}`,
    description: `Single-pole-and-neutral RCBO combining ${amps} A overcurrent protection with 30 mA type ${type} earth-leakage protection for personnel safety on final sub-circuits.`,
    cat: 'rcbo-rcd',
    specs: [
      ['poles', 'Poles', '1P+N'],
      ['current', 'Rated current (In)', `${amps}`, 'A'],
      ['curve', 'Trip curve', 'C'],
      ['sensitivity', 'Sensitivity (IΔn)', '30 mA'],
      ['rcdType', 'RCD type', `Type ${type}`],
      ['icn', 'Breaking capacity', '6 kA'],
    ],
    price,
    stMarys,
    supplier: 120,
    popularity: id === 'abb-ds201-c16-a30' ? 70 : undefined,
  })),

  // ── Contactors ──────────────────────────────────────────────────────
  ...(
    [
      ['sch-lc1d09bd', 'LC1D09BD', 9, 4, '24 V DC', 89.0, 54],
      ['sch-lc1d12bd', 'LC1D12BD', 12, 5.5, '24 V DC', 98.0, 30],
      ['sch-lc1d18bd', 'LC1D18BD', 18, 7.5, '24 V DC', 129.0, 22],
      ['sch-lc1d25bd', 'LC1D25BD', 25, 11, '24 V DC', 168.0, 8],
      ['sch-lc1d09m7', 'LC1D09M7', 9, 4, '220 V AC', 64.0, 75],
      ['sch-lc1d32p7', 'LC1D32P7', 32, 15, '230 V AC', 189.0, 0],
    ] as const
  ).map(([id, mfr, amps, kw, coil, price, stMarys]): Seed => ({
    id,
    brand: 'schneider-electric',
    series: 'TeSys D',
    mfr,
    title: `TeSys D contactor 3P ${amps} A AC-3, ${coil} coil`,
    description: `Three-pole contactor rated ${amps} A AC-3 (${kw} kW at 400 V) with a ${coil} coil and 1 NO + 1 NC auxiliary contact. DIN-rail or screw mount.`,
    cat: 'contactors',
    specs: [
      ['poles', 'Poles', '3P'],
      ['current', 'AC-3 current', `${amps}`, 'A'],
      ['ac3kw', 'Motor power AC-3 at 400 V', `${kw}`, 'kW'],
      ['coil', 'Coil voltage', coil],
      ['aux', 'Auxiliary contacts', '1 NO + 1 NC'],
    ],
    price,
    stMarys,
    supplier: 60,
    accessories: ['omron-my2n-gs-24dc'],
    popularity: id === 'sch-lc1d09bd' ? 90 : undefined,
  })),

  // ── MPCBs ───────────────────────────────────────────────────────────
  ...(
    [
      ['sie-3rv2011-1aa10', 'siemens', 'SIRIUS 3RV2', '3RV2011-1AA10', '1.1–1.6', 'S00', 112.0, 16],
      ['sie-3rv2011-1ea10', 'siemens', 'SIRIUS 3RV2', '3RV2011-1EA10', '2.8–4', 'S00', 112.0, 24],
      ['sie-3rv2011-1ha10', 'siemens', 'SIRIUS 3RV2', '3RV2011-1HA10', '5.5–8', 'S00', 118.0, 10],
      ['sie-3rv2021-4aa10', 'siemens', 'SIRIUS 3RV2', '3RV2021-4AA10', '10–16', 'S0', 146.0, 0],
      ['abb-ms132-2-5', 'abb', 'ABB MS132', 'MS132-2.5', '1.6–2.5', 'MS132', 98.0, 20],
      ['abb-ms132-6-3', 'abb', 'ABB MS132', 'MS132-6.3', '4–6.3', 'MS132', 98.0, 34],
      ['abb-ms132-10', 'abb', 'ABB MS132', 'MS132-10', '6.3–10', 'MS132', 104.0, 12],
    ] as const
  ).map(([id, brand, series, mfr, range, frame, price, stMarys]): Seed => ({
    id,
    brand,
    series,
    mfr,
    title: `${series} motor protection breaker ${range} A`,
    description: `Three-pole motor protection circuit breaker with adjustable thermal overload setting of ${range} A and fixed magnetic trip. Rotary handle, DIN-rail mount.`,
    cat: 'mpcb',
    specs: [
      ['range', 'Setting range', range, 'A'],
      ['frame', 'Frame size', frame],
      ['poles', 'Poles', '3P'],
      ['icu', 'Short-circuit breaking capacity', 'See datasheet'],
    ],
    price,
    stMarys,
    supplier: 40,
    accessories: ['sch-lc1d09bd'],
    alternatives:
      id === 'abb-ms132-6-3'
        ? ['sie-3rv2011-1ha10']
        : id === 'sie-3rv2011-1ha10'
          ? ['abb-ms132-6-3']
          : [],
    popularity: id === 'sie-3rv2011-1ea10' ? 60 : undefined,
  })),

  // ── Power supplies ──────────────────────────────────────────────────
  ...(
    [
      ['mw-sdr-75-24', 'mean-well', 'Mean Well SDR', 'SDR-75-24', 75, 3.2, 86.0, 25],
      ['mw-sdr-120-24', 'mean-well', 'Mean Well SDR', 'SDR-120-24', 120, 5, 108.0, 40],
      ['mw-sdr-240-24', 'mean-well', 'Mean Well SDR', 'SDR-240-24', 240, 10, 176.0, 18],
      ['mw-sdr-480-24', 'mean-well', 'Mean Well SDR', 'SDR-480-24', 480, 20, 342.0, 4],
      ['phx-2904601', 'phoenix-contact', 'QUINT4-POWER', '2904601', 240, 10, 398.0, 0],
    ] as const
  ).map(([id, brand, series, mfr, watts, amps, price, stMarys]): Seed => ({
    id,
    brand,
    series,
    mfr,
    title: `${series} DIN-rail power supply 24 V DC ${amps} A ${watts} W`,
    description: `Single-phase DIN-rail switch-mode power supply, 24 V DC output at ${amps} A (${watts} W). For PLC, sensor and control-circuit supply.`,
    cat: 'power-supplies',
    specs: [
      ['voltage', 'Output voltage', '24 V DC'],
      ['current', 'Output current', `${amps}`, 'A'],
      ['power', 'Output power', `${watts}`, 'W'],
      ['input', 'Input', '1-phase AC'],
      ['mount', 'Mounting', 'DIN rail'],
    ],
    price,
    stMarys,
    supplier: 50,
    alternatives:
      id === 'mw-sdr-240-24' ? ['phx-2904601'] : id === 'phx-2904601' ? ['mw-sdr-240-24'] : [],
    popularity: id === 'mw-sdr-120-24' ? 85 : undefined,
  })),

  // ── Terminals ───────────────────────────────────────────────────────
  ...(
    [
      [
        'phx-3044102',
        'phoenix-contact',
        'UT',
        '3044102',
        'UT 4 feed-through terminal',
        '4 mm²',
        'Feed-through',
        1.45,
        900,
      ],
      [
        'phx-3044128',
        'phoenix-contact',
        'UT',
        '3044128',
        'UT 4-PE earth terminal',
        '4 mm²',
        'Earth',
        4.9,
        300,
      ],
      [
        'phx-3044076',
        'phoenix-contact',
        'UT',
        '3044076',
        'UT 2.5 feed-through terminal',
        '2.5 mm²',
        'Feed-through',
        1.2,
        1200,
      ],
      [
        'wm-1020100',
        'weidmuller',
        'W-Series',
        '1020100',
        'WDU 4 feed-through terminal',
        '4 mm²',
        'Feed-through',
        1.38,
        600,
      ],
      [
        'wm-1020000',
        'weidmuller',
        'W-Series',
        '1020000',
        'WDU 2.5 feed-through terminal',
        '2.5 mm²',
        'Feed-through',
        1.15,
        0,
      ],
      [
        'phx-1201442',
        'phoenix-contact',
        'CLIPFIX',
        '1201442',
        'E/UK end clamp',
        '—',
        'Accessory',
        0.95,
        500,
      ],
    ] as const
  ).map(([id, brand, series, mfr, name, csa, kind, price, stMarys]): Seed => ({
    id,
    brand,
    series,
    mfr,
    title: `${name}${csa !== '—' ? `, ${csa}` : ''}`,
    description:
      kind === 'Accessory'
        ? 'End clamp that locks a row of terminal blocks in place on 35 mm DIN rail.'
        : `${kind} screw-clamp terminal block for conductors up to ${csa}, for 35 mm DIN rail.`,
    cat: 'terminals',
    specs: [
      ['kind', 'Type', kind],
      ['csa', 'Cross-section', csa],
      ['rail', 'Rail', 'NS 35'],
    ],
    price,
    stMarys,
    supplier: 2000,
    accessories: kind === 'Accessory' ? [] : ['phx-1201442'],
    alternatives:
      id === 'phx-3044102' ? ['wm-1020100'] : id === 'wm-1020100' ? ['phx-3044102'] : [],
  })),

  // ── Relays ──────────────────────────────────────────────────────────
  ...(
    [
      ['omron-my2n-gs-24dc', 'omron', 'MY', 'MY2N-GS DC24', 'Plug-in relay', '2 CO', 9.8, 160],
      ['omron-my4n-gs-24dc', 'omron', 'MY', 'MY4N-GS DC24', 'Plug-in relay', '4 CO', 12.4, 90],
      [
        'omron-g2rv-sr500-24dc',
        'omron',
        'G2RV',
        'G2RV-SR500 DC24',
        'Slim interface relay',
        '1 CO',
        21.5,
        70,
      ],
      [
        'phx-2966171',
        'phoenix-contact',
        'PLC-INTERFACE',
        '2966171',
        'Slim interface relay',
        '1 CO',
        24.9,
        0,
      ],
    ] as const
  ).map(([id, brand, series, mfr, name, contacts, price, stMarys]): Seed => ({
    id,
    brand,
    series,
    mfr,
    title: `${series} ${name.toLowerCase()} 24 V DC, ${contacts}`,
    description: `${name} with 24 V DC coil and ${contacts} contacts${name.startsWith('Plug') ? ', LED indicator and test button. Socket sold separately.' : ', 6.2 mm wide with socket.'}`,
    cat: 'relays-timers',
    specs: [
      ['coil', 'Coil voltage', '24 V DC'],
      ['contacts', 'Contacts', contacts],
      ['form', 'Form', name],
    ],
    price,
    stMarys,
    supplier: 300,
    alternatives:
      id === 'omron-g2rv-sr500-24dc'
        ? ['phx-2966171']
        : id === 'phx-2966171'
          ? ['omron-g2rv-sr500-24dc']
          : [],
  })),
];

export const products: Product[] = seeds.map(make);
