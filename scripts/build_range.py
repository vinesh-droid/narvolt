"""Build data/range.json (the full product range) from the master sourcing list.

Run after editing the spreadsheet:
    python3 scripts/build_range.py

Each Master list row becomes one product on the website. Rows without a sell
price show "Price on request" and can be added to a quote, not the cart.
"""
import json
import re
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
XLSX = ROOT / 'sourcing' / 'Narvolt-Electrical-Master-Sourcing-List.xlsx'
OUT = ROOT / 'data' / 'range.json'
IMAGES = ROOT / 'public' / 'products'

# Master list "Category" -> website category slug (see data/categories.ts)
CATEGORY = {
    'Miniature circuit breakers': 'mcb',
    'Residual current protection': 'rcbo-rcd',
    'Moulded case circuit breakers': 'mccb',
    'Air circuit breakers': 'acb',
    'Fuses & fuse holders': 'fuses',
    'Surge protection': 'surge-protection',
    'Isolators': 'isolators',
    'Changeover & transfer': 'changeover',
    'Switches': 'switches',
    'Modular DIN devices': 'modular-din',
    'Contactors': 'contactors',
    'Overload relays': 'overload-relays',
    'Motor protection circuit breakers': 'mpcb',
    'Starters': 'starters',
    'Soft starters': 'soft-starters',
    'Monitoring relays': 'monitoring-relays',
    'Variable speed drives': 'vsd',
    'Electric motors': 'motors',
    'Servo & motion': 'servo-motion',
    'Relays': 'relays-timers',
    'Timers & counters': 'timers-counters',
    'Process control': 'process-control',
    'PLCs & logic controllers': 'plc-io',
    'HMIs': 'hmi',
    'Industrial PCs & IIoT': 'industrial-pcs',
    'Proximity sensors': 'proximity-sensors',
    'Photoelectric sensors': 'photoelectric-sensors',
    'Specialty sensors': 'specialty-sensors',
    'Process sensors': 'process-sensors',
    'Sensor cables & IO-Link': 'sensor-cables',
    'Machine safety': 'machine-safety',
    'DIN rail power supplies': 'power-supplies',
    'Control transformers': 'control-transformers',
    'UPS': 'ups',
    'Terminal blocks': 'terminals',
    'Ferrules & lugs': 'ferrules-lugs',
    'Enclosures': 'enclosures',
    'Enclosure accessories': 'enclosure-accessories',
    'Climate control': 'climate-control',
    'Cable': 'cable',
    'Cable management': 'duct-ties',
    'Cable glands': 'cable-glands',
    'Energy & power meters': 'energy-meters',
    'Current transformers': 'current-transformers',
    'Power factor correction': 'power-factor',
    'Ethernet & fieldbus': 'networking',
    'Pilot devices 22 mm': 'pilot-devices',
    'Signal towers & beacons': 'signal-towers',
    'Tools': 'tools',
    'Consumables': 'consumables',
    'Fixings & hand tools': 'fixings-hand-tools',
    # Contractor ranges
    'Power points': 'power-points',
    'Switches & dimmers': 'switches-dimmers',
    'Weatherproof': 'weatherproof',
    'Downlights': 'downlights',
    'Battens & highbays': 'battens-highbays',
    'Floodlights & outdoor': 'floodlights-outdoor',
    'Exit & emergency': 'exit-emergency',
    'Ceiling & wall lights': 'ceiling-wall-lights',
    'Sensors & PE cells': 'lighting-sensors',
    'Strip lights & drivers': 'strip-lights',
    'Lamps & globes': 'lamps-globes',
    'TPS & building wire': 'tps-building-wire',
    'Data, coax & security cable': 'data-coax-cable',
    'Joints, lugs & connectors': 'joints-connectors',
    'Rigid & corrugated conduit': 'conduit',
    'Conduit fittings': 'conduit-fittings',
    'Ceiling fans': 'ceiling-fans',
    'Exhaust fans & heaters': 'exhaust-fans',
    'Air conditioning install': 'air-conditioning',
    'Data & TV outlets': 'data-tv-outlets',
    'Patch leads & connectors': 'patch-leads',
    'Antennas & amplifiers': 'antennas',
    'Smoke alarms': 'smoke-alarms',
    'Wiring accessories': 'wiring-accessories',
    'Tapes, ties & sundries': 'sundries',
    'Distribution boards': 'distribution-boards',
    'Meter boxes & mains': 'meter-boxes',
    'PV isolation & protection': 'pv-isolation',
    'Solar accessories': 'solar-accessories',
    'EV charging': 'ev-charging',
    'PPE & lockout': 'ppe-lockout',
}

# Brand names that match an existing brand page (data/brands.ts)
BRAND = {
    'ABB': 'abb',
    'Schneider Electric': 'schneider-electric',
    'Clipsal (Schneider Electric)': 'clipsal',
    'Siemens': 'siemens',
    'Eaton (Moeller)': 'eaton',
    'Phoenix Contact': 'phoenix-contact',
    'Weidmüller': 'weidmuller',
    'Omron': 'omron',
    'Mean Well': 'mean-well',
    'Rittal': 'rittal',
    'WAGO': 'wago',
}


def slugify(s: str) -> str:
    s = s.lower().replace('ü', 'u').replace('+', ' plus ')
    return re.sub(r'(^-|-$)', '', re.sub(r'[^a-z0-9]+', '-', s))


def clean(v):
    if v is None:
        return None
    s = str(v).strip()
    return s or None


def main():
    wb = openpyxl.load_workbook(XLSX, read_only=True, data_only=True)
    ws = wb['Master list']
    head = [c for c in next(ws.iter_rows(max_row=1, values_only=True))]
    col = {name: i for i, name in enumerate(head)}

    def g(row, name):
        return clean(row[col[name]])

    out, brands = [], {}
    for row in ws.iter_rows(min_row=2, values_only=True):
        line_id = g(row, 'Line ID')
        if not line_id:
            continue
        cat = CATEGORY.get(g(row, 'Category'))
        if not cat:
            raise SystemExit(f'{line_id}: no website category for {g(row, "Category")!r}')
        brand_name = g(row, 'Brand') or 'House brand / generic'
        brand = BRAND.get(brand_name) or slugify(brand_name)
        brands.setdefault(brand, brand_name)
        part = g(row, 'Manufacturer part no.')
        if part and part.startswith('['):
            part = None
        sell = row[col['Sell price ex GST ($)']]
        price = round(float(sell) * 100) if isinstance(sell, (int, float)) and sell > 0 else None
        lead = row[col['Lead time (days)']]
        out.append(
            {
                'id': line_id,
                'cat': cat,
                'type': g(row, 'Subcategory'),
                'brand': brand,
                'series': g(row, 'Series / range'),
                'desc': g(row, 'Item description'),
                'rating': g(row, 'Key rating / variant'),
                'part': part,
                'status': g(row, 'Part no. status'),
                'unit': g(row, 'Unit'),
                'pack': row[col['Pack qty']] if isinstance(row[col['Pack qty']], int) else 1,
                'priority': g(row, 'Priority'),
                'alt': g(row, 'Alternative / equivalent'),
                'notes': g(row, 'Notes'),
                'price': price,
                'lead': lead if isinstance(lead, int) else None,
                'image': next(
                    (f'/products/{p.name}' for ext in ('jpg', 'png', 'webp')
                     if (p := IMAGES / f'{line_id}.{ext}').exists()),
                    None,
                ),
            }
        )

    data = {
        'source': XLSX.name,
        'brands': [{'slug': k, 'name': v} for k, v in sorted(brands.items())],
        'items': out,
    }
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
    with_img = sum(1 for o in out if o['image'])
    print(f'Wrote {len(out)} items ({with_img} with photos), {len(brands)} brands to {OUT.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
