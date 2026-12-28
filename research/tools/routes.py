#!/usr/bin/env python3
"""Computes real road routes for every researched property with the public OSRM router
(router.project-osrm.org, OpenStreetMap data) and caches them in research/routes/.

For each UK property:      Islington -> property, and property -> Islington.
For each mainland property: Calais ferry port, Coquelles (LeShuttle) and Dunkirk ferry port -> property, and back.
Shared legs:               Islington <-> Dover Eastern Docks, Islington <-> Folkestone LeShuttle terminal.

Durations are OSRM free-flow figures (no traffic). The site adds an adjustable traffic allowance on top.
Re-run after adding properties; existing cache entries are reused unless --force is given.
"""
import glob, json, os, subprocess, sys, time

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
OUT = os.path.join(ROOT, 'routes')
os.makedirs(OUT, exist_ok=True)
FORCE = '--force' in sys.argv

PLACES = {
    'islington': (51.5416, -0.1031),
    'dover': (51.1264, 1.3336),
    'folkestone': (51.0947, 1.1211),
    'calais': (50.9660, 1.8620),
    'coquelles': (50.9225, 1.8126),
    'dunkirk': (51.0205, 2.1975),
}

# Points used to detect charged roads on a computed route (within RADIUS_KM of any route vertex).
GEOFENCES = {
    'blackwall': [(51.5052, -0.0035), (51.5100, -0.0062)],
    'silvertown': [(51.5010, 0.0120)],
    'dartford': [(51.4650, 0.2585)],
    'm6toll': [(52.6640, -1.9050), (52.6330, -1.7900), (52.6005, -1.7370)],
    'a16-herquelingue': [(50.6722, 1.6608)],
    'a26-setques': [(50.7140, 2.1540)],
}


def decode(poly):
    pts, idx, lat, lng = [], 0, 0, 0
    while idx < len(poly):
        for is_lng in (False, True):
            shift = result = 0
            while True:
                b = ord(poly[idx]) - 63
                idx += 1
                result |= (b & 0x1F) << shift
                shift += 5
                if b < 0x20:
                    break
            d = ~(result >> 1) if result & 1 else result >> 1
            if is_lng:
                lng += d
            else:
                lat += d
        pts.append((lat / 1e5, lng / 1e5))
    return pts


def near(pts, fence, radius_km=0.9):
    import math
    for la, lo in fence:
        c = math.cos(math.radians(la))
        for a, b in pts:
            if abs(a - la) * 111 < radius_km and abs(b - lo) * 111 * c < radius_km:
                return True
    return False


def osrm(a, b):
    url = (f'https://router.project-osrm.org/route/v1/driving/{a[1]},{a[0]};{b[1]},{b[0]}'
           '?overview=full&geometries=polyline&steps=true')
    for attempt in range(4):
        out = subprocess.run(['curl', '-s', '-m', '40', '-A', 'somewhere-for-two-research/1.0', url],
                             capture_output=True, text=True).stdout
        try:
            j = json.loads(out)
            if j.get('code') == 'Ok':
                return j['routes'][0]
        except Exception:
            pass
        time.sleep(3 + attempt * 3)
    return None


def simplify(pts, tol=0.0006):
    """Douglas-Peucker, tolerance in degrees (about 60 m)."""
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        s, e = stack.pop()
        (x1, y1), (x2, y2) = pts[s], pts[e]
        dx, dy = x2 - x1, y2 - y1
        n = (dx * dx + dy * dy) ** 0.5 or 1e-12
        best, bi = 0, None
        for i in range(s + 1, e):
            d = abs(dy * (pts[i][0] - x1) - dx * (pts[i][1] - y1)) / n
            if d > best:
                best, bi = d, i
        if bi is not None and best > tol:
            keep[bi] = True
            stack.append((s, bi))
            stack.append((bi, e))
    return [p for p, k in zip(pts, keep) if k]


def leg(name, a, b):
    path = os.path.join(OUT, name + '.json')
    if os.path.exists(path) and not FORCE:
        return json.load(open(path))
    r = osrm(a, b)
    time.sleep(1.05)
    if not r:
        print('  ! route failed', name, file=sys.stderr)
        return None
    pts = decode(r['geometry'])
    # Major road sequence: refs of steps longer than 4 km, in order, de-duplicated.
    roads, by_ref = [], {}
    for st in r['legs'][0]['steps']:
        ref = (st.get('ref') or '').split(';')[0].strip()
        if not ref:
            continue
        by_ref[ref] = by_ref.get(ref, 0) + st['distance']
        if st['distance'] > 4000 and (not roads or roads[-1] != ref):
            roads.append(ref)
    seen, seq = set(), []
    for x in roads:
        if x not in seen:
            seen.add(x)
            seq.append(x)
    rec = {
        'name': name,
        'km': round(r['distance'] / 1000, 1),
        'miles': round(r['distance'] / 1609.344, 1),
        'freeFlowMin': round(r['duration'] / 60),
        'roads': seq[:9],
        'roadKm': {k: round(v / 1000) for k, v in sorted(by_ref.items(), key=lambda kv: -kv[1])[:8]},
        'charged': [k for k, f in GEOFENCES.items() if near(pts, f)],
        'geometry': [[round(a, 4), round(b, 4)] for a, b in simplify(pts)],
        'source': 'router.project-osrm.org (OpenStreetMap), free-flow',
        'computedAt': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
    }
    json.dump(rec, open(path, 'w'))
    return rec


def main():
    I = PLACES['islington']
    for port in ('dover', 'folkestone'):
        for nm, a, b in ((f'islington__{port}', I, PLACES[port]), (f'{port}__islington', PLACES[port], I)):
            r = leg(nm, a, b)
            print(nm, r and (r['km'], r['freeFlowMin'], r['roads'], r['charged']))
    props = []
    for f in sorted(glob.glob(os.path.join(ROOT, 'properties', '*.json'))):
        props += json.load(open(f))
    for p in props:
        if p.get('lat') is None:
            continue
        here = (p['lat'], p['lng'])
        if p['country'] == 'GB':
            o = leg(f"{p['id']}__out", I, here)
            b = leg(f"{p['id']}__back", here, I)
            print(p['id'], o and (o['km'], o['freeFlowMin'], o['roads'], o['charged']), b and b['freeFlowMin'])
        else:
            row = []
            for port in ('calais', 'coquelles', 'dunkirk'):
                o = leg(f"{p['id']}__{port}_out", PLACES[port], here)
                b = leg(f"{p['id']}__{port}_back", here, PLACES[port])
                row.append((port, o and o['km'], o and o['freeFlowMin'], b and b['freeFlowMin']))
                if port == 'calais' and o:
                    print('   roads', o['roads'], o['roadKm'], o['charged'])
            print(p['id'], row)


if __name__ == '__main__':
    main()
