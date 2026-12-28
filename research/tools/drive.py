#!/usr/bin/env python3
"""Real road distance and free-flow drive time between two points (OSRM, OpenStreetMap data).

  python3 drive.py <lat1>,<lng1> <lat2>,<lng2> [<lat3>,<lng3> ...]

Prints km, miles and minutes for each leg from the FIRST point to each later point.
Free-flow minutes are optimistic: add roughly 10-15% for rural winter driving.
"""
import json, subprocess, sys, time

def route(a, b):
    (la1, lo1), (la2, lo2) = a, b
    url = f'https://router.project-osrm.org/route/v1/driving/{lo1},{la1};{lo2},{la2}?overview=false'
    for attempt in range(4):
        try:
            out = subprocess.run(['curl', '-s', '-m', '30', url], capture_output=True, text=True).stdout
            d = json.loads(out)
            r = d['routes'][0]
            return r['distance'] / 1000, r['duration'] / 60
        except Exception as e:
            time.sleep(2 + attempt * 2)
    return None, None

if __name__ == '__main__':
    pts = [tuple(float(v) for v in p.split(',')) for p in sys.argv[1:]]
    if len(pts) < 2:
        print(__doc__); sys.exit(0)
    for p in pts[1:]:
        km, mins = route(pts[0], p)
        if km is None:
            print(p, 'routing failed')
        else:
            print(f'{p}: {km:.1f} km / {km*0.621371:.1f} mi, {mins:.0f} min free-flow')
        time.sleep(1.1)
