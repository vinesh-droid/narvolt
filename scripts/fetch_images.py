"""Download manufacturer product photos into public/products/<Line ID>.jpg.

    python3 scripts/fetch_images.py          # fetch what is missing
    python3 scripts/build_range.py           # then rebuild data/range.json

Only brands whose website serves a photo for a part number are handled here.
Any image you add by hand works too: save it as public/products/NV-01234.jpg
(the Line ID from the master sourcing list) and rebuild.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'products'
RANGE = ROOT / 'data' / 'range.json'


def curl(url: str, dest: Path | None = None) -> str:
    args = ['curl', '-sL', '--max-time', '40', '--fail', url]
    if dest:
        args += ['-o', str(dest)]
        subprocess.run(args, check=True, capture_output=True)
        return ''
    return subprocess.run(args, check=True, capture_output=True, text=True).stdout


def wago(part: str) -> str | None:
    html = curl(f'https://www.wago.com/au/p/{part}')
    m = re.search(r'/medias/768-([^"\' ?]+)\?context=[A-Za-z0-9=]+', html)
    return f'https://www.wago.com{m.group(0)}' if m else None


def schneider(part: str) -> str | None:
    # Schneider's download server serves the main photo by part number.
    direct = f'https://download.se.com/files?p_Doc_Ref={part}_Image&p_File_Type=rendition_369_jpg'
    if subprocess.run(['curl', '-sfI', '--max-time', '30', direct], capture_output=True).returncode == 0:
        return direct
    # Otherwise take the main image named on the Australian product page.
    html = curl(f'https://www.se.com/au/en/product/{part}/')
    m = re.search(r'"image":\["(https://download\.se\.com/files\?p_Doc_Ref=[^&"]+)&p_File_Type=rendition_\d+_jpg', html)
    return f'{m.group(1)}&p_File_Type=rendition_369_jpg' if m else None


# Mean Well publishes one photo per series on its series-search page.
MEANWELL_SERIES = {
    'HDR': '1cd2b777-db60-4b8b-8ba5-fe588fb5bf69.png',
    'MDR': 'MDR.png',
    'NDR': 'f846563c-6009-449c-97d3-d69dc0ff1db2.png',
    'SDR': 'cd0aabd7-c369-4e0b-8f61-9f338b7ad91b.png',
    'EDR': '68a82ecb-87be-4f75-b546-526f24ec5bdd.png',
    'LRS': 'LRS.png',
    'HLG': '410ef892-e157-42c4-a578-9282e17d85c3.jpg',
    'DRC': 'security_DIN.png',
}


def mean_well(part: str) -> str | None:
    f = MEANWELL_SERIES.get(part.split('-')[0])
    return f'https://www.meanwell.com/Upload/{f}?w=600&h=450&mode=max' if f else None


def ipd(part: str) -> str | None:
    # IPD (ABB's Australian distributor) names photos after the part number.
    base = 'https://www.ipd.com.au/images/ProductImages/'
    names = dict.fromkeys([re.sub(r'[\s/\-.]', '', part), re.sub(r'[\s/]', '', part),
                           re.sub(r'\s', '', part).replace('/', '-')])
    for n in names:
        for ext in ('jpg', 'png'):
            if subprocess.run(['curl', '-sfI', '--max-time', '20', base + f'{n}.{ext}'], capture_output=True).returncode == 0:
                return base + f'{n}.{ext}'
    return None


def rittal(part: str) -> str | None:
    html = curl(f'https://www.rittal.com/com-en/product/show/variantdetail.action?productID={part}')
    m = re.search(r'og:image" content="([^"]+)', html)
    return m.group(1) if m else None


FETCHERS = {'wago': wago, 'schneider-electric': schneider, 'mean-well': mean_well,
            'abb': ipd, 'novaris': ipd, 'rittal': rittal}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    items = json.loads(RANGE.read_text())['items']
    done = failed = 0
    for it in items:
        fetch = FETCHERS.get(it['brand'])
        if not fetch or not it['part']:
            continue
        dest = OUT / f"{it['id']}.jpg"
        if dest.exists():
            continue
        try:
            url = fetch(it['part'])
            if not url:
                raise ValueError('no image on page')
            curl(url, dest)
            done += 1
            print('ok  ', it['id'], it['part'])
        except Exception as e:  # keep going; report at the end
            failed += 1
            print('fail', it['id'], it['part'], e, file=sys.stderr)
    print(f'{done} downloaded, {failed} failed')


if __name__ == '__main__':
    main()
