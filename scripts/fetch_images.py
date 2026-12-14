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


FETCHERS = {'wago': wago}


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
