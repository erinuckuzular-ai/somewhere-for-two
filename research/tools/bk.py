#!/usr/bin/env python3
"""Booking.com dataset helper (Apify voyager/booking-scraper output).

  python3 bk.py fetch <signed-dataset-url> <name>   download to research/raw/bk_<name>.json and print a compact table
  python3 bk.py list <name> [--max TOTAL] [--min-score S] [--flag hot_tub|sauna|pool|fireplace|spa|bath|entire]
  python3 bk.py show <name> <idx>                   full detail for one property (rooms, prices, facilities, photos)

Prices printed are the TOTAL for the stay as displayed (displayedPrice + excludedTaxesPrice) for the cheapest
room option that sleeps 2. Always re-read `show` before recording a price.
"""
import json, os, subprocess, sys

RAW = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'raw')
KEYS = {
    'hot_tub': ['hot tub', 'jacuzzi', 'spa bath', 'whirlpool'],
    'sauna': ['sauna', 'hammam', 'steam room'],
    'pool': ['swimming pool', 'indoor pool', 'plunge pool', 'pool with view'],
    'fireplace': ['fireplace', 'wood burner', 'log burner', 'wood-burning', 'stove'],
    'spa': ['spa and wellness', 'spa facilities', 'spa lounge', 'wellness'],
    'bath': ['bath'],
    'entire': ['entire '],
    'kitchen': ['kitchen', 'kitchenette'],
    'free_parking': ['free parking'],
    'view': ['mountain view', 'lake view', 'river view', 'sea view', 'garden view', 'landmark view'],
}

def path(name):
    return os.path.join(RAW, f'bk_{name}.json')

def opt_total(o):
    dp, tx = o.get('displayedPrice'), o.get('excludedTaxesPrice') or 0
    if dp is None:
        return o.get('price')
    return dp + tx

def best_room(x):
    best = None
    for r in x.get('rooms') or []:
        if not r.get('available', True):
            continue
        for o in r.get('options') or []:
            if (o.get('persons') or r.get('persons') or 2) < 2:
                continue
            t = opt_total(o)
            if t is None:
                continue
            if best is None or t < best[0]:
                best = (t, r, o)
    return best

def texts(x):
    fac = []
    for g in x.get('facilities') or []:
        fac += [f.get('name', '') for f in g.get('facilities') or []]
    rooms = []
    for r in x.get('rooms') or []:
        rooms += r.get('facilities') or []
    return ' | '.join(fac).lower(), ' | '.join(rooms).lower(), (x.get('description') or '').lower()

def flags(x):
    fac, rooms, desc = texts(x)
    out = []
    for k, words in KEYS.items():
        src = fac + ' || ' + rooms + (' || ' + desc if k in ('hot_tub', 'fireplace', 'sauna') else '')
        if any(w in src for w in words):
            out.append(k)
    return out

def row(i, x):
    b = best_room(x)
    total = round(b[0]) if b else None
    room = b[1].get('roomType') if b else '-'
    left = b[1].get('roomsLeft') if b else None
    return (f"{i:>3} | {x.get('name','')[:44]:<44} | {x.get('type','')[:12]:<12} | £{total} | {x.get('rating')}/{x.get('reviews')} | "
            f"{(x.get('address') or {}).get('city','')[:22]} | {room[:38]} (left {left}) | {','.join(flags(x))}")

def load(name):
    return json.load(open(path(name)))

def cmd_fetch(url, name):
    os.makedirs(RAW, exist_ok=True)
    if 'format=' not in url:
        url += ('&' if '?' in url else '?') + 'format=json'
    subprocess.run(['curl', '-s', '-m', '120', '-o', path(name), url], check=True)
    d = load(name)
    print(f'{len(d)} properties saved to {path(name)}')
    cmd_list(name, [])

def cmd_list(name, args):
    d = load(name)
    mx = float(args[args.index('--max') + 1]) if '--max' in args else None
    ms = float(args[args.index('--min-score') + 1]) if '--min-score' in args else None
    fl = [args[i + 1] for i, a in enumerate(args) if a == '--flag']
    for i, x in enumerate(d):
        b = best_room(x)
        if mx and (not b or b[0] > mx):
            continue
        if ms and (x.get('rating') or 0) < ms:
            continue
        if fl and not all(f in flags(x) for f in fl):
            continue
        print(row(i, x))

def cmd_show(name, idx):
    x = load(name)[int(idx)]
    print('NAME      ', x.get('name'), '|', x.get('type'), '| stars', x.get('stars'))
    print('URL       ', x.get('url'))
    print('ADDRESS   ', (x.get('address') or {}).get('full'), '| coords', x.get('location'))
    print('RATING    ', x.get('rating'), x.get('ratingLabel'), '| reviews', x.get('reviews'))
    print('CATEGORY  ', ', '.join(f"{c['title']} {c['score']}" for c in x.get('categoryReviews') or []))
    print('DATES     ', x.get('checkInDate'), '->', x.get('checkOutDate'), '| scraped', x.get('timeOfScrapeISO'))
    print('CHECK-IN  ', x.get('checkIn'), '| CHECK-OUT', x.get('checkOut'))
    print('BREAKFAST ', x.get('breakfast'))
    print('DESCRIPTION', (x.get('description') or '')[:1800])
    print('FINE PRINT', (x.get('finePrint') or '')[:900])
    print('ROOMS (available for these dates):')
    for r in x.get('rooms') or []:
        beds = '; '.join(((b.get('room') or '') + ' ' + ', '.join(b.get('beds') or [])).strip() for b in r.get('bedTypes') or [])
        print(f"  - {r.get('roomType')} | sleeps {r.get('persons')} | beds: {beds} | left {r.get('roomsLeft')} | {r.get('url')}")
        print('      facilities:', ', '.join(r.get('facilities') or [])[:500])
        for o in r.get('options') or []:
            print(f"      option: TOTAL £{opt_total(o):.2f} (displayed {o.get('displayedPrice')} + taxes {o.get('excludedTaxesPrice')}; list {o.get('price')}) "
                  f"persons {o.get('persons')} | discount: {(o.get('discount') or {}).get('text')} {(o.get('discount') or {}).get('description','')[:90]} | "
                  f"{'; '.join(o.get('yourChoices') or [])}")
    print('FACILITIES:')
    for g in x.get('facilities') or []:
        names = [f.get('name', '') + (' (extra charge)' if (f.get('additionalInfo') or {}).get('requiresAdditionalCharge') else '') for f in g.get('facilities') or []]
        if names:
            print(f"  {g.get('name')}: {', '.join(names)}")
    rs = x.get('reviewSummary') or {}
    for k in ('pros', 'cons'):
        for p in (rs.get(k) or [])[:5]:
            print(f"  review {k}: {p.get('description')} ({p.get('numberOfMentions')})")
    print('IMAGES (first 10):')
    for u in (x.get('images') or [])[:10]:
        print('  ', u)

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a:
        print(__doc__); sys.exit(0)
    if a[0] == 'fetch': cmd_fetch(a[1], a[2])
    elif a[0] == 'list': cmd_list(a[1], a[2:])
    elif a[0] == 'show': cmd_show(a[1], a[2])
    else: print(__doc__)
