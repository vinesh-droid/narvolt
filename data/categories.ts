import type { Category, Facet } from '@/types/catalog';

const brandFacet = { key: 'brand', label: 'Brand', type: 'checkbox' } as const;
/** Product type, from the "Subcategory" column of the master sourcing list. */
const typeFacet = { key: 'type', label: 'Type', type: 'checkbox' } as const;

const group = (slug: string, name: string, intro: string): Category => ({
  slug,
  name,
  intro,
  facets: [brandFacet, typeFacet],
});

const sub = (
  slug: string,
  name: string,
  parentSlug: string,
  extra: { intro?: string; guideSlug?: string; facets?: Facet[] } = {},
): Category => ({
  slug,
  name,
  parentSlug,
  intro: extra.intro,
  guideSlug: extra.guideSlug,
  facets: [brandFacet, typeFacet, ...(extra.facets ?? [])],
});

/**
 * Top-level groups (mega menu columns) and their categories. They follow the
 * Group and Category columns of the master sourcing list; scripts/build_range.py
 * maps each spreadsheet category to one of these slugs.
 */
export const categories: Category[] = [
  group(
    'circuit-protection',
    'Circuit protection',
    'Breakers, RCDs, fuses and surge protection for distribution and control panels.',
  ),
  sub('mcb', 'MCBs', 'circuit-protection', {
    guideSlug: 'mcb-rcbo-or-mccb',
    intro:
      'Miniature circuit breakers for final sub-circuits and control circuits. Filter by poles, rated current, trip curve and breaking capacity.',
    facets: [
      { key: 'poles', label: 'Poles', type: 'chips' },
      { key: 'current', label: 'Rated current (In)', type: 'select' },
      { key: 'curve', label: 'Trip curve', type: 'chips' },
      { key: 'icn', label: 'Breaking capacity', type: 'chips' },
    ],
  }),
  sub('rcbo-rcd', 'RCBOs & RCDs', 'circuit-protection', {
    guideSlug: 'mcb-rcbo-or-mccb',
    intro: 'Combined overcurrent and earth-leakage protection, and residual current devices.',
    facets: [
      { key: 'current', label: 'Rated current (In)', type: 'select' },
      { key: 'sensitivity', label: 'Sensitivity', type: 'chips' },
      { key: 'rcdType', label: 'RCD type', type: 'chips' },
    ],
  }),
  sub('mccb', 'MCCBs', 'circuit-protection', {
    intro: 'Moulded case circuit breakers for mains, sub-mains and large feeders.',
  }),
  sub('acb', 'Air circuit breakers', 'circuit-protection'),
  sub('fuses', 'Fuses & fuse holders', 'circuit-protection'),
  sub('surge-protection', 'Surge protection', 'circuit-protection'),

  group(
    'switching',
    'Switching & isolation',
    'Isolators, changeover switches and modular DIN-rail devices.',
  ),
  sub('isolators', 'Isolators', 'switching'),
  sub('changeover', 'Changeover & transfer', 'switching'),
  sub('switches', 'Switches', 'switching'),
  sub('modular-din', 'Modular DIN devices', 'switching'),

  group(
    'motor-control',
    'Motor control',
    'Contactors, overloads, motor protection breakers, starters and soft starters.',
  ),
  sub('contactors', 'Contactors', 'motor-control', {
    intro: 'AC-3 rated contactors for motor switching. Check coil voltage before ordering.',
    facets: [
      { key: 'current', label: 'AC-3 current', type: 'select' },
      { key: 'coil', label: 'Coil voltage', type: 'chips' },
    ],
  }),
  sub('overload-relays', 'Overload relays', 'motor-control'),
  sub('mpcb', 'Motor protection breakers', 'motor-control', {
    intro: 'Motor protection circuit breakers with adjustable thermal setting and magnetic trip.',
    facets: [{ key: 'range', label: 'Setting range', type: 'select' }],
  }),
  sub('starters', 'Starters', 'motor-control'),
  sub('soft-starters', 'Soft starters', 'motor-control'),
  sub('monitoring-relays', 'Monitoring relays', 'motor-control'),

  group('drives-motors', 'Drives & motors', 'Variable speed drives, motors and servo systems.'),
  sub('vsd', 'Variable speed drives', 'drives-motors'),
  sub('motors', 'Electric motors', 'drives-motors'),
  sub('servo-motion', 'Servo & motion', 'drives-motors'),

  group('control-relays', 'Control & relays', 'Relays, timers, counters and process controllers.'),
  sub('relays-timers', 'Relays', 'control-relays', {
    intro: 'Plug-in, slim interface and solid state relays for control circuits.',
    facets: [
      { key: 'coil', label: 'Coil voltage', type: 'chips' },
      { key: 'contacts', label: 'Contacts', type: 'chips' },
    ],
  }),
  sub('timers-counters', 'Timers & counters', 'control-relays'),
  sub('process-control', 'Process control', 'control-relays'),

  group('automation', 'Automation', 'PLCs, HMIs and industrial PCs.'),
  sub('plc-io', 'PLCs & logic controllers', 'automation'),
  sub('hmi', 'HMIs', 'automation'),
  sub('industrial-pcs', 'Industrial PCs & IIoT', 'automation'),
  sub('networking', 'Industrial networking', 'automation'),

  group('sensors-safety', 'Sensors & safety', 'Sensing, IO-Link and machine safety.'),
  sub('proximity-sensors', 'Proximity sensors', 'sensors-safety'),
  sub('photoelectric-sensors', 'Photoelectric sensors', 'sensors-safety'),
  sub('specialty-sensors', 'Specialty sensors', 'sensors-safety'),
  sub('process-sensors', 'Process sensors', 'sensors-safety'),
  sub('sensor-cables', 'Sensor cables & IO-Link', 'sensors-safety'),
  sub('machine-safety', 'Machine safety', 'sensors-safety'),

  group('power', 'Power supplies', 'DIN-rail power supplies, control transformers and UPS.'),
  sub('power-supplies', 'DIN rail power supplies', 'power', {
    intro: 'DIN-rail switch-mode power supplies for 24 V DC control circuits.',
    facets: [
      { key: 'power', label: 'Output power', type: 'select' },
      { key: 'voltage', label: 'Output voltage', type: 'chips' },
    ],
  }),
  sub('control-transformers', 'Control transformers', 'power'),
  sub('ups', 'UPS', 'power'),

  group('terminals-wiring', 'Terminals & wiring', 'Terminal blocks, ferrules and lugs.'),
  sub('terminals', 'Terminal blocks', 'terminals-wiring', {
    intro: 'Screw, push-in and spring terminal blocks, earth terminals and accessories.',
    facets: [
      { key: 'csa', label: 'Cross-section', type: 'chips' },
      { key: 'kind', label: 'Terminal type', type: 'chips' },
    ],
  }),
  sub('ferrules-lugs', 'Ferrules & lugs', 'terminals-wiring'),

  group('enclosures-climate', 'Enclosures & climate', 'Enclosures, accessories and cooling.'),
  sub('enclosures', 'Enclosures', 'enclosures-climate'),
  sub('enclosure-accessories', 'Enclosure accessories', 'enclosures-climate'),
  sub('climate-control', 'Climate control', 'enclosures-climate'),

  group('cable-management', 'Cable & management', 'Cable, duct, ties and glands.'),
  sub('cable', 'Cable', 'cable-management'),
  sub('duct-ties', 'Duct, ties & marking', 'cable-management'),
  sub('cable-glands', 'Cable glands', 'cable-management'),

  group('metering', 'Metering & power quality', 'Meters, CTs and power factor correction.'),
  sub('energy-meters', 'Energy & power meters', 'metering'),
  sub('current-transformers', 'Current transformers', 'metering'),
  sub('power-factor', 'Power factor correction', 'metering'),

  group('signalling', 'Signalling & pilot devices', '22 mm pushbuttons, lights and signal towers.'),
  sub('pilot-devices', 'Pilot devices 22 mm', 'signalling'),
  sub('signal-towers', 'Signal towers & beacons', 'signalling'),

  group(
    'tools-consumables',
    'Tools & consumables',
    'Panel build and test tools, and workshop consumables.',
  ),
  sub('tools', 'Tools', 'tools-consumables'),
  sub('consumables', 'Consumables', 'tools-consumables'),
  sub('fixings-hand-tools', 'Fixings & hand tools', 'tools-consumables'),

  // ── Contractor ranges ───────────────────────────────────────────────
  group(
    'power-points-switches',
    'Power points & switches',
    'Power points, switches, dimmers and weatherproof outlets from Clipsal, HPM, Hager and more.',
  ),
  sub('power-points', 'Power points', 'power-points-switches'),
  sub('switches-dimmers', 'Switches & dimmers', 'power-points-switches'),
  sub('weatherproof', 'Weatherproof', 'power-points-switches'),

  group(
    'lighting',
    'Lighting',
    'LED downlights, battens, floodlights, exit and emergency, sensors and globes.',
  ),
  sub('downlights', 'Downlights', 'lighting'),
  sub('battens-highbays', 'Battens & highbays', 'lighting'),
  sub('floodlights-outdoor', 'Floodlights & outdoor', 'lighting'),
  sub('exit-emergency', 'Exit & emergency', 'lighting'),
  sub('ceiling-wall-lights', 'Ceiling & wall lights', 'lighting'),
  sub('lighting-sensors', 'Sensors & PE cells', 'lighting'),
  sub('strip-lights', 'Strip lights & drivers', 'lighting'),
  sub('lamps-globes', 'Lamps & globes', 'lighting'),

  group(
    'building-cable',
    'Building cable',
    'TPS, building wire, data and coax cable, joints and connectors.',
  ),
  sub('tps-building-wire', 'TPS & building wire', 'building-cable'),
  sub('data-coax-cable', 'Data, coax & security cable', 'building-cable'),
  sub('joints-connectors', 'Joints, lugs & connectors', 'building-cable'),

  group(
    'conduit-fittings-group',
    'Conduit & fittings',
    'Rigid and corrugated conduit, fittings, glue and surface duct.',
  ),
  sub('conduit', 'Rigid & corrugated conduit', 'conduit-fittings-group'),
  sub('conduit-fittings', 'Conduit fittings', 'conduit-fittings-group'),

  group(
    'fans-ventilation',
    'Fans, ventilation & A/C',
    'Ceiling fans, exhaust fans, bathroom heaters and split system install gear.',
  ),
  sub('ceiling-fans', 'Ceiling fans', 'fans-ventilation'),
  sub('exhaust-fans', 'Exhaust fans & heaters', 'fans-ventilation'),
  sub('air-conditioning', 'Air conditioning install', 'fans-ventilation'),

  group(
    'tv-data-phone',
    'TV, data & phone',
    'Data and TV outlets, patch leads, cabinets, antennas and amplifiers.',
  ),
  sub('data-tv-outlets', 'Data & TV outlets', 'tv-data-phone'),
  sub('patch-leads', 'Patch leads & connectors', 'tv-data-phone'),
  sub('antennas', 'Antennas & amplifiers', 'tv-data-phone'),

  group(
    'accessories',
    'Electrical accessories',
    'Smoke alarms, wiring accessories, tapes, ties and sundries.',
  ),
  sub('smoke-alarms', 'Smoke alarms', 'accessories'),
  sub('wiring-accessories', 'Wiring accessories', 'accessories'),
  sub('sundries', 'Tapes, ties & sundries', 'accessories'),

  group(
    'switchboards',
    'Switchboards & meter boxes',
    'Distribution boards, weatherproof enclosures, meter boxes and mains gear.',
  ),
  sub('distribution-boards', 'Distribution boards', 'switchboards'),
  sub('meter-boxes', 'Meter boxes & mains', 'switchboards'),

  group('solar-ev', 'Solar & EV', 'PV isolators, MC4 connectors, solar cable and EV chargers.'),
  sub('pv-isolation', 'PV isolation & protection', 'solar-ev'),
  sub('solar-accessories', 'Solar accessories', 'solar-ev'),
  sub('ev-charging', 'EV charging', 'solar-ev'),

  group('safety', 'Safety equipment', 'Insulated gloves, arc flash, lockout and PPE.'),
  sub('ppe-lockout', 'PPE & lockout', 'safety'),
];

/** Mega menu order. */
const contractorGroups = [
  'power-points-switches',
  'lighting',
  'building-cable',
  'conduit-fittings-group',
  'fans-ventilation',
  'tv-data-phone',
  'accessories',
  'switchboards',
  'solar-ev',
  'safety',
];

/** Mega menu order: contractor ranges first, then industrial. */
export const menuGroups = [
  ...contractorGroups,
  ...categories
    .filter((c) => !c.parentSlug && !contractorGroups.includes(c.slug))
    .map((c) => c.slug),
];
