#!/usr/bin/env python3
"""Turns research/ into the datasets the site reads (src/data/*.json, public/routes/*.json).

Edit the files in research/properties and research/transport, then run:  npm run data
Selection rules are at the top so they are easy to change."""
import glob, json, math, os, re, sys, time

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
R = lambda *p: os.path.join(ROOT, 'research', *p)
load = lambda p: json.load(open(p))
sys.path.insert(0, os.path.join(ROOT, 'research'))
sys.dont_write_bytecode = True
from corrections import CORRECTIONS, NOT_CAPTURED_CHECKOUT, SUSPECT_NEARBY  # noqa: E402

PHOTOS = load(R('tools', 'photo-order.json'))

def correct(x):
    for path, v in CORRECTIONS.get(x['id'], {}).items():
        d, *rest = path.split('.')
        if rest: x[d][rest[0]] = v
        else: x[d] = v
    if x['id'] in NOT_CAPTURED_CHECKOUT: x['checkOut'] = None
    for n in x['nearby']:
        if (x['id'], n['name']) in SUSPECT_NEARBY: n['driveMin'] = n['distanceKm'] = None
    r = x['room']
    if r.get('bed'):
        r['bed'] = re.sub(r'(?i)extra-large double( \(super king\))?', 'Extra-large double (181 to 210 cm)', r['bed'])
        r['bed'] = re.sub(r'(?i)(?<!extra-)\blarge double( \((?:king|super king)\))?(?! \()', 'Large double (151 to 180 cm)', r['bed'])
    if r.get('shower') == 'Shower' and x['booking']['platform'] == 'Airbnb' and r.get('bathtub') is None:
        r['shower'] = 'Not itemised on the listing'
    for k in ('summary', 'distinctive'):
        x[k] = re.sub(r'^UNCONFIRMED ALTERNATE\.?:? *', '', x[k]).replace('on this patch', 'in this area').replace('in this patch', 'in this area')
    h = HERO.get(x['id'], 0)
    x['images'] = x['images'][h:h + 1] + x['images'][:h] + x['images'][h + 1:]
    if x['id'] in PHOTOS['urls']:
        i0 = x['images'][0]
        x['images'] = [dict(i0, url='https://a0.muscache.com/im/pictures/' + u + '?im_w=1200') for u in PHOTOS['urls'][x['id']]]
    h = PHOTOS['lead'].get(x['id'], 0)
    x['images'] = x['images'][h:h + 1] + x['images'][:h] + x['images'][h + 1:]
    x['images'] = [im for n, im in enumerate(x['images']) if n not in PHOTOS['skip'].get(x['id'], [])]
    x['whyGo'] = [w.replace('on this patch', 'in this area') for w in x['whyGo']]
    return x

TARGET = 120
SOFT_MAX = 550            # above this = stretch
MAX_DOOR_MIN = 8 * 60 + 15  # above this = beyond the limit
LISTS = ('ghent', 'brussels', 'antwerp')  # separate city lists, each with its own page
KEEP = {'wren-lodge-lingwood-norfolk', 'kerkhotel-biervliet', 'bb-petit-chateau-biervliet'}
HERO = {  # which listing photo opens each place (index into the research file's images)
    'ellasfield-shepherd-hut': 2, 'mendip-magic-cottage': 1, 'waterfield-house-dorset': 2, 'swan-inn-swinbrook': 3,
    'poachers-cottage-dorset': 1, 'plumcot-halt-canterbury': 3, 'porters-helmsley': 3, 'shingle-shack-dungeness': 1, 'mill-house-maescar': 1, 'hermitage-sapperton': 2,
    'maison-elincourt-spa-emily': 1, 'maes-y-neuadd': 1, 'cider-press-symonds-yat-west': 1, 'parva-farmhouse-tintern': 2,
    'de-stuifduinen-wetteren': 2, '42-church-street-ashbourne': 2, 'woodward-farm-house-appleton-le-moors': 3,
    'green-grove-country-house-malhamdale': 2, 'wyvill-arms-constable-burton': 1, 'la-demeure-n5-cambrai': 1,
    'passe-partout-oedelem': 1, 'au-coin-de-paradis-samer': 1, 'bb-petit-chateau-biervliet': 1, 'the-windmill-blackthorn-hill': 2,
}
GONE = 'Booked by someone else: no longer free for these nights when rechecked on 28 December.'
DATED = 'Verified, but the interiors felt dated.'
DROP = {  # verified, but left out of the collection: id -> reason
    'swan-inn-swinbrook': GONE,
    'au-coin-de-paradis-samer': GONE,
    'porters-helmsley': GONE,
    'hotel-philippe-suites-philippine': GONE,
    'passe-partout-oedelem': GONE,
    'green-grove-country-house-malhamdale': GONE,
    'mendip-magic-cottage': GONE,
    'mill-house-maescar': GONE,
    'hermitage-sapperton': GONE,
    'wren-lodge-lingwood-norfolk': GONE,
    'relais-de-la-baie-millencourt': GONE,
    'clos-saint-joseph-yvetot': GONE,
    **{i: DATED for i in ('maison-elincourt-spa-emily', 'chateau-des-eglantines', 'winsley-park-farm-leominster', 'hostellerie-du-chateau-mesnil-saint-nicaise',
        'villa-vauban-ypres', 'fleece-inn-dolphinholme', 'la-coulonniere-wismes', 'chateau-de-saint-pierre-brouck', 'mill-at-glynhir', 'old-white-hart-lyddington',
        'hares-rest-shepherds-hut-ellesmere', 'het-houten-paard-ypres', 'elm-tree-cottage-thirsk', 'villa-h-garden-cramant')},
    **{i: 'The photographs on the listing are too weak to judge it by.' for i in ('cottage-with-a-view-brabourne', 'hundred-acre-studio', 'the-silo-cosy-camping-suffolk')},
    **{i: 'These exact nights could not be confirmed at a final price.' for i in ('the-windmill-blackthorn-hill', 'nether-farm-roundhouses-ashbourne',
        'rowden-mill-station-parcel-office', 'axelse-hof-natuurhuisje-axel')},
    'plough-inn-finstock': "The listing's own photos show camping pods, and the exact unit is unclear.",
    'the-playhouse-rye': 'No parking stated on the listing and a single review.',
    'maroon-fairground-wagon-coppins-farm': 'No guest reviews could be found.',
    'red-lion-inn-partney': 'Held back: weakest atmosphere score.',
}
BEYOND_SHOWN = {'la-chouette-nuit', 'cabane-therain', 'lit-de-la-saane', 'le-chat-spa', 'villa-h-garden-cramant', 'chateau-des-eglantines', 'clos-saint-joseph-yvetot', 't-voske-zundert'}
RECAT = {
    'bb-petit-chateau-biervliet': 'spa-wellness', 'relais-de-la-baie-millencourt': 'spa-wellness',
    'de-stuifduinen-wetteren': 'hidden-gems', '42-church-street-ashbourne': 'architectural-unusual',
    'hares-rest-shepherds-hut-ellesmere': 'woodland-cabins',
}

# Official Sanef class 1 tariffs from 1 Feb 2026 (Calais / Boulogne barrier columns), one way in EUR.
SANEF = 'Official Sanef class 1 tariff, in force since 1 Feb 2026.'
ALT = lambda m, k, d, w: {'extraMin': m, 'extraKm': k, 'description': d, 'worthIt': w}
STO = ALT(9, 12, 'Free A16 and D-roads to Saint-Omer instead of the A26.', 'Either is fine: a few minutes for a few euros.')
ABB = ALT(50, 4, 'Free A16 to Boulogne, then the D901 through Montreuil.', 'No. Fifty minutes each way to save about £8.')
TOLLS = {
    'la-coulonniere-wismes': [('A26 Calais to Saint-Omer', 2.8, True, SANEF, STO)],
    'le-clos-hucqueliers': [('A26 Calais to Saint-Omer', 2.8, True, SANEF, STO)],
    'au-coin-de-paradis-samer': [('A16 exit 28, Boulogne Sud', 1.1, True, SANEF + ' Leaving one exit earlier is free.', None)],
    'relais-de-la-baie-millencourt': [('A16 Boulogne to Abbeville', 9.3, True, SANEF, ABB)],
    'la-demeure-n5-cambrai': [('A26 and A2 to Cambrai', 11.8, True, SANEF, ALT(47, 50, 'Toll-free A16, A25 and A23 via Lille.', 'No. The extra petrol cancels most of the saving.'))],
    'suite-terracotta-wargnies-le-grand': [('A26 and A2 to Hordain', 13.3, True, SANEF, ALT(11, -10, 'Toll-free A16, A25 and A23 via Lille.', 'Yes: about £22 saved over the return trip for about 11 minutes each way.'))],
    'hostellerie-du-chateau-mesnil-saint-nicaise': [('A26 and A1 to exit 13, Haute Picardie', 12.4, True, SANEF, None)],
    'maison-elincourt-spa-emily': [('A26 and A1 to Ressons', 17.7, True, SANEF + ' The A1 varies its price on peak return days.', None)],
    'clos-saint-joseph-yvetot': [('A16 to Abbeville', 9.3, True, SANEF, None), ('A29 Saint-Saëns towards Yvetot', 9.5, False, 'Upper estimate: this is the full tariff to Le Havre; Yvetot is a shorter stretch.', None)],
    # Second search, 28 December
    **{i: [('A26 to exit 7, Arras', 9.3, True, SANEF, ALT(28, 39, 'Toll-free A16 and A25, then D-roads.', 'No. Half an hour each way to save about £8.'))]
       for i in ('gem-of-arras', 'cosy-break-arras', 'belfry-view-arras')},
    **{i: [('A16 to Amiens', 13.6, True, SANEF, ALT(80, 0, 'Free A16 to Boulogne, then D-roads.', 'No. Eighty minutes each way to save about £11.'))]
       for i in ('grand-appart-amiens', 'chalet-hortillonnages', 'jardin-sur-l-eau-amiens')},
    **{i: [('A16 to exit 26, Étaples', 3.5, True, SANEF, ALT(11, -3, 'Free A16 to Boulogne, then the D940 coast road.', 'Marginal. A nice drive in daylight.'))]
       for i in ('cucq-beach-flat', 'cocoon-inn-cucq')},
    'la-bergerie-recques': [('A16 to exit 26, Étaples', 3.5, True, SANEF, None)],
    'farmhouse-saint-georges': [('A16 to exit 25, Berck', 4.7, True, SANEF, None)],
    'la-leontine-abbeville': [('A16 Boulogne to Abbeville', 9.3, True, SANEF, ABB)],
    'la-chouette-nuit': [('A16 Boulogne to Abbeville', 9.3, True, SANEF, ABB)],
    'le-chat-spa': [('A16 Boulogne to Abbeville', 9.3, True, SANEF, ABB)],
    'lit-de-la-saane': [('A16 Boulogne to Abbeville', 9.3, True, SANEF, ABB), ('A29 from Saint-Saëns', 9.5, False, 'Upper estimate: this is the full tariff to Le Havre; you leave much sooner.', None)],
    'cabane-therain': [('A16 to Beauvais', 21.0, False, 'Our estimate, scaled from the official fare to Amiens Sud.', None)],
    'orchard-flat-autheux': [('A26 to Lillers', 5.5, True, SANEF, None)],
    'gites-clarence': [('A26 to Lillers', 5.5, True, SANEF, None)],
    'casa-costa-rica-bethune': [('A26 to Béthune', 7.1, True, SANEF, None)],
    'loge-en-or-lens': [('A26 towards Arras', 9.3, False, 'Upper estimate: this is the fare to Arras, one exit further on.', None)],
    'instant-nature-beaulencourt': [('A26 and A1 to Bapaume', 12.4, False, 'Upper estimate: this is the fare to Haute Picardie, further south.', None)],
    'swan-hut-peronne': [('A26 and A1 to Péronne', 12.4, False, 'Upper estimate: this is the fare to Haute Picardie, further south.', None)],
    'maison-iris-saint-omer': [('A26 Calais to Saint-Omer', 2.8, True, SANEF, STO)],
    'nuits-pastel-saint-quentin': [('A26 to Saint-Quentin Nord', 15.4, True, SANEF, None)],
    'villa-h-garden-cramant': [('A26 Calais to Reims', 26.6, True, SANEF, None)],
}

JUNK = re.compile(r'(Drive from Calais|Calais ferry port|Calais port|free-flow|ceiling|Beyond the limit|STRETCH|drive cap|Apify|Genius|the lead|workstream|cheapest verified stay in this patch)', re.I)
TAGJUNK = re.compile(r'(calais-port|stretch|drive-limit|unconfirmed-alternate|good value|last room|needs a phone|free cancellation until|free-cancellation|non-refundable|adults-feel|review score|possible private)', re.I)

def clean_list(xs):
    out = []
    for x in xs or []:
        if JUNK.search(x):
            continue
        out.append(x.strip().replace('GBP ', '£').replace('EUR ', '€').rstrip('.'))
    return out

def txt(x):
    return x.replace('GBP ', '£').replace('GBP', '£').replace('EUR ', '€') if isinstance(x, str) else x

def level(v, privacy_entire=False):
    if v is True: return 'private'
    if not v or v == 'none': return None
    s = str(v).lower()
    if s in ('private', 'shared'): return s
    if 'may to september' in s or 'shared-outdoor' in s: return None  # closed in winter
    return 'shared' if 'shared' in s else 'private'

def fire(v):
    if v is True: return 'private'
    if not v or v == 'none': return None
    s = str(v).lower()
    if s == 'electric': return None
    if s in ('wood-burner', 'open-fire'): return 'private'
    if s == 'shared-lounge': return 'shared'
    if '(private)' in s: return 'private'
    if 'outdoor' in s: return 'outdoor'
    return 'shared'

def wtext(v, yes):
    if v is True: return yes
    if not v or v == 'none': return None
    return {'private': 'Private', 'shared': 'Shared', 'wood-burner': 'Wood burner', 'open-fire': 'Open fire',
            'shared-lounge': 'In the shared lounge', 'electric': 'Electric fire effect only',
            'shared-outdoor': 'Shared outdoor pool, closed in winter'}.get(v, v)

def times(s):
    return ['%02d:%s' % (int(a), b) for a, b in re.findall(r'(\d{1,2})[:.](\d\d)', s or '')]

PRIV = {'hotel-room': 'A room in a small hotel, inn or B&B', 'entire-place': 'Whole place, just for the two of you',
        'self-contained-suite': 'Self-contained suite'}
TYPE = {'bnb': 'Bed and breakfast', 'unusual': 'Unusual stay', 'barn': 'Converted barn', 'chapel': 'Converted church',
        'mill': 'Windmill', 'chateau': 'Château', 'manor': 'Manor house', 'inn': 'Inn with rooms', 'townhouse': 'Town house',
        'farmhouse': 'Farmhouse', 'cottage': 'Cottage', 'apartment': 'Apartment'}

def leg(name):
    p = R('routes', name + '.json')
    if not os.path.exists(p): return None, None
    r = load(p)
    ch = ['blackwall'] if 'blackwall' in r['charged'] else []
    if 'm6toll' in r['charged'] and 'M6 Toll' in r['roads']: ch.append('m6toll')
    return dict(km=r['km'], miles=r['miles'], min=r['freeFlowMin'], roads=r['roads'], charged=ch), r['geometry']

# ── Transport ──────────────────────────────────────────────────────────────────────────
rules, cr = load(R('transport', 'rules.json')), load(R('transport', 'crossings.json'))
ops = {o['id']: o for o in cr['operators']}
PICKS = [  # operator, fare index, label, uk port, eu port
    ('irish-ferries-calais', 0, 'Irish Ferries, mid-morning', 'dover', 'calais'),
    ('irish-ferries-calais', 1, 'Irish Ferries, early start', 'dover', 'calais'),
    ('po-calais', 0, 'P&O, later return', 'dover', 'calais'),
    ('dfds-calais', 1, 'DFDS to Calais', 'dover', 'calais'),
    ('dfds-dunkirk', 0, 'DFDS to Dunkirk', 'dover', 'dunkirk'),
    ('leshuttle', 0, 'LeShuttle, saver', 'folkestone', 'coquelles'),
    ('leshuttle', 4, 'LeShuttle, early start', 'folkestone', 'coquelles'),
]
crossings = []
for oid, i, label, uk, eu in PICKS:
    o, f = ops[oid], ops[oid]['fares'][i]
    crossings.append(dict(
        id=f'{oid}-{i}', operator=o['operator'], mode=o['mode'], label=label, ukPort=uk, euPort=eu,
        ukTerminal=o['ukTerminal'], euTerminal=o['euTerminal'],
        out=dict(depart=f['outbound']['departLocal'], arrive=f['outbound']['arriveLocal']),
        back={'depart': f['return']['departLocal'], 'arrive': f['return']['arriveLocal']},
        crossingMin=o['crossingMinutes'], checkInMin=o['checkIn']['latestMinutesBefore'], checkInNote=o['checkIn']['notes'],
        disembarkMin=10 if o['mode'] == 'train' else 15, price=f['returnPriceGBP'], priceIsLive=f['priceIsLive'],
        ticketType=f['ticketType'], flexibility=f['flexibility'], cancellation=f['cancellation'],
        source=f['source'].split(' ')[0], bookingUrl=o['bookingUrl'], notes=''))

def fuel(code, label):
    x = next(f for f in rules['fuelPrices'] if f['code'] == code)
    return dict(price=x['pricePerLitre'], currency=x['currency'], asOf=x['asOf'][:10], source=x['source'].split(' ')[0], label=label)

uk_legs, uk_geo = {}, {}
for port in ('dover', 'folkestone'):
    o, go = leg(f'islington__{port}'); b, gb = leg(f'{port}__islington')
    uk_legs[port] = dict(out=o, back=b); uk_geo[port] = dict(out=go, back=gb)

transport = dict(
    checkedAt=cr['checkedAt'],
    fx=dict(gbpToEur=rules['exchangeRate']['gbpToEur'], asOf=rules['exchangeRate']['asOf'], source=rules['exchangeRate']['source']),
    fuel={'GB': fuel('GB', 'UK average, unleaded'), 'FR': fuel('FR', 'France'), 'BE': fuel('BE', 'Belgium'), 'NL': fuel('NL', 'Netherlands')},
    vehicle=dict(model='2021 Mercedes-Benz GLA 180 AMG Line, 1.3 petrol', defaultMpg=36, wltpMpg=42.2, tankLitres=43,
                 note='36 mpg is our estimate: about 85% of the official 42.2 mpg, allowing for winter motorway driving with luggage.'),
    ukLegs=uk_legs, crossings=crossings,
    ukCharges={
        'blackwall': dict(name='Blackwall Tunnel', gbpEachWay=4.2, verified=False, avoidable=True, altExtraMin=15,
                          note='£4.20 without TfL Auto Pay, £1.55 off-peak with it. Reported by Auto Express, not re-read on TfL. Tower Bridge is free but adds roughly 10 to 20 minutes.'),
        'm6toll': dict(name='M6 Toll', gbpEachWay=12.0, verified=True, avoidable=True, altExtraMin=15, note='Optional; the M6 is free.')},
    recommended=dict(cheapest='irish-ferries-calais-0', fastest='leshuttle-0', best='irish-ferries-calais-0',
                     why={k: v['why'] for k, v in cr['recommended'].items()}),
    rules=dict(
        lez=[dict(zone=z['zone'], cost=str(z.get('cost') or ''), applies=str(z.get('appliesToRouteWhen') or ''), requirement=z.get('requirement') or '') for z in rules['lowEmissionZones'] if not z['zone'].startswith(('German', 'Luxembourg'))],
        winter=[dict(country=w['country'], winterTyres=w['winterTyres'], compulsoryKit=w['compulsoryKit']) for w in rules['winterAndKit'] if not w['country'].startswith(('German', 'Luxem'))],
        documents=rules['documents'],
        fireworks=[dict(country=f['country'], rule=f['rule'], source=f['source'].split(' ')[0]) for f in rules['fireworksLaw'] if not f['country'].startswith(('German', 'Luxem'))],
        traffic=[dict(corridor=t['corridor'], expectation=t['expectation'], source=t['source'].split(' ')[0]) for t in rules['traffic']],
        disruption=[dict(topic=d['topic'], detail=d['detail']) for d in cr['disruption']],
        unverified=rules['unverified']))

# ── Properties ─────────────────────────────────────────────────────────────────────────
geos, props, problems = {}, [], []
def quick(p, j):
    """Default-settings elapsed minutes and total, mirroring src/lib/calc.ts for tiering only."""
    s = lambda m: max(0, math.ceil(m / 135) - 1) * 20
    lk = (100 * 4.54609) / (36 * 1.609344) / 100
    fx = transport['fx']['gbpToEur']
    pr = p['price']; acc = (pr['amount'] or 0) / (fx if pr['currency'] == 'EUR' else 1) + pr['cleaning'] + pr['touristTax'] + pr['parking']
    if j['kind'] == 'uk':
        m = round(j['out']['min'] * 1.1)
        return m + s(m), acc + (j['out']['km'] + j['back']['km']) * lk * 1.483 + 4.2 * (len(j['out']['charged']) + len(j['back']['charged']))
    u, e = uk_legs['dover'], j['legs']['calais']
    m = round(e['out']['min'] * 1.1)
    return (round(u['out']['min'] * 1.1) + 90 + 90 + 15 + m + s(m),
            acc + 109 + 8.4 + (u['out']['km'] + u['back']['km']) * lk * 1.483
            + (e['out']['km'] + e['back']['km']) * lk * transport['fuel'][p['country']]['price'] / fx
            + sum(t['eurOneWay'] * 2 / fx for t in j['tolls']))

seen = set()
for f in sorted(glob.glob(R('properties', '*.json'))):
    ws = os.path.basename(f)[:-5]
    for x in map(correct, load(f)):
        pid = x['id']
        if pid in seen: problems.append('duplicate ' + pid); continue
        seen.add(pid)
        w, rm, pr = x['wellness'], x['room'], x['price']
        blob = ' '.join([x['summary'], x['distinctive'], ' '.join(x['whyGo']), ' '.join(x['tags']), pr.get('includes') or '']).lower()
        priv = str(x['privacy'])
        entire = priv == 'entire-place' or priv.lower().startswith('entire')
        ht, sa = level(w.get('hotTub')), level(w.get('sauna'))
        if pid == 'bb-petit-chateau-biervliet': ht = sa = 'shared'
        kitchen = bool(rm.get('kitchen')) and not re.match(r'(none|coffee|tea)', str(rm['kitchen']).lower())
        inc = (pr.get('includes') or '').lower()
        ci, co = times(x.get('checkIn')), times(x.get('checkOut'))
        if x['country'] == 'GB':
            o, go = leg(pid + '__out'); b, gb = leg(pid + '__back')
            if not o or not b: problems.append('no route ' + pid); continue
            j = dict(kind='uk', out=o, back=b, notes=[]); geos[pid] = dict(out=go, back=gb)
        else:
            legs, gg = {}, {}
            for port in ('calais', 'coquelles', 'dunkirk'):
                o, go = leg(f'{pid}__{port}_out'); b, gb = leg(f'{pid}__{port}_back')
                if o and b: legs[port] = dict(out=o, back=b); gg[port] = dict(out=go, back=gb)
            if 'calais' not in legs: problems.append('no route ' + pid); continue
            j = dict(kind='eu', legs=legs, notes=[], tolls=[dict(name=n, eurOneWay=e, verified=v, note=nt, alt=a) for n, e, v, nt, a in TOLLS.get(pid, [])])
            geos[pid] = gg
        ex = [dict(label=e.get('name') or e.get('label') or 'Mandatory extra', amount=e.get('amount') or 0) for e in pr.get('mandatoryExtras') or [] if isinstance(e, dict)]
        rec = dict(
            id=pid, name=x['name'], unitName=x['unitName'], country=x['country'], region=x['region'], locality=x['locality'],
            lat=x['lat'], lng=x['lng'], coordsNote='Approximate: the platform hides the exact address' if 'approx' in x['coordsPrecision'] else 'Property location',
            type=TYPE.get(x['type'], x['type']), category=RECAT.get(pid, x['primaryCategory']),
            tags=[t.replace('-', ' ') for t in x['tags'] if not TAGJUNK.search(t)],
            distinctive=txt(x['distinctive']).rstrip('.') + '.', summary=txt(x['summary']), whyGo=clean_list(x['whyGo']), drawbacks=clean_list(x['drawbacks']),
            booking=dict(platform=x['booking']['platform'], url=x['booking']['url']),
            availability=dict(status=x['availability']['status'], checkedAt=x['availability']['checkedAt'],
                              evidence=re.sub(r'\s*[^.]*Apify[^.]*\.?', '', x['availability']['evidence'] or ''), unitsLeft=x['availability'].get('unitsLeft')),
            price=dict(currency=pr['currency'], amount=pr['total'], verified=bool(pr['verified']), includes=txt(pr.get('includes')),
                       cancellation=txt(pr.get('cancellation')), notes=None, cleaning=0, touristTax=0, parking=pr.get('parkingFee') or 0, extras=ex),
            reviews={k: x['reviews'].get(k) for k in ('score', 'scale', 'count', 'source')},
            room={k: rm.get(k) for k in ('bed', 'bathroom', 'bathtub', 'shower', 'heating', 'kitchen', 'sizeSqm')},
            parking=x['parking'], privacy=PRIV.get(priv, priv),
            features=dict(hotTub=ht, sauna=sa, pool=level(w.get('pool')), spa=isinstance(w.get('spa'), str), fireplace=fire(w.get('fireplace')),
                          bathtub=bool(rm.get('bathtub')), kitchen=kitchen, entire=entire,
                          breakfast=bool('breakfast-included' in x['tags'] or 'breakfast included' in x['tags'] or re.search(r'breakfast included|including (exceptional |superb )?breakfast', inc)) and 'not included' not in inc,
                          scenic=x['assessment']['area'] >= 8 or bool(re.search(r'\b(view|river|forest|woodland|mountain|coast|sea|lake|valley|moor|hills)', blob)),
                          restaurantOnSite=any(r.get('driveMin') == 0 and 'site' in (r.get('note') or '').lower() for r in x['restaurants']) or 'restaurant and bar downstairs' in blob),
            wellness=dict(hotTub=wtext(w.get('hotTub'), 'Private hot tub'), sauna=wtext(w.get('sauna'), 'Private sauna'), pool=wtext(w.get('pool'), 'Pool'),
                          fireplace=wtext(w.get('fireplace'), 'Wood burner or fire'), spa=w.get('spa') or None, included=w.get('included') if (ht or sa or isinstance(w.get('spa'), str)) else None,
                          extraCharges=txt(w.get('extraCharges')), openOverNewYear=w.get('openOverNewYear') or 'unconfirmed', notes=w.get('notes')),
            checkIn=x.get('checkIn'), checkOut=x.get('checkOut'), checkInFrom=ci[0] if ci else '15:00',
            checkInUntil=ci[1] if len(ci) > 1 else None, checkOutBy=co[-1] if co else '10:00',
            images=[dict(url=i['url'], credit=i['credit'], sourceUrl=i['sourceUrl']) for i in x['images']],
            nearby=[{k: n.get(k) for k in ('name', 'type', 'lat', 'lng', 'driveMin', 'distanceKm', 'note', 'newYear')} for n in x['nearby']],
            restaurants=[{k: n.get(k) for k in ('name', 'driveMin', 'note', 'nyeStatus', 'source')} for n in x['restaurants']],
            nye=dict(summary=txt(x['nye'].get('summary')), fireworks=x['nye']['fireworks'], events=x['nye'].get('events') or []),
            assessment={k: x['assessment'][k] for k in ('quality', 'romance', 'wellness', 'area', 'nye')},
            sources=[u for u in dict.fromkeys(q if isinstance(q, str) else (q.get('url') or q.get('source') or q.get('label') or '') for q in x['sources']) if u], journey=j, tier='main', tierReason=None, _ws=ws)
        door, tot = quick(rec, j)
        a = rec['assessment']; ev = (a['quality'] * 25 + a['romance'] * 20 + a['wellness'] * 15 + a['area'] * 10 + a['nye'] * 5) / 7.5
        val = min(100, ev * min(1.5, max(.5, 500 / max(1, tot))) ** .8)
        rec['_s'] = (a['quality'] * 25 + a['romance'] * 20 + a['wellness'] * 15 + a['area'] * 10 + a['nye'] * 5) / 10 + val * .2 + max(0, 100 - (door / 60 - 1.5) / 6.5 * 80) * .05
        rec['_t'], rec['_d'] = tot, door
        h = f'{door // 60} h {door % 60:02d}'
        if rec['availability']['status'] != 'verified':
            rec['tier'], rec['tierReason'] = 'unverified', 'We could not confirm these exact two nights at a final price. Contact the owner before relying on it.'
        elif door > MAX_DOOR_MIN and rec['_ws'] not in LISTS:  # the city lists were asked for by name, so they keep places a little over
            rec['tier'], rec['tierReason'] = 'beyond', f'About {h} door to door by the cheapest ferry, past your eight-hour limit.'
        elif tot > SOFT_MAX:
            rec['tier'], rec['tierReason'] = 'stretch', f'About £{tot:.0f} all in, above your £550 maximum.'
        props.append(rec)

# The separate city lists: kept apart, so they never change the main list's order, ranks or counts.
extra = [p for ws in LISTS for p in sorted((p for p in props if p['_ws'] == ws), key=lambda p: -p['_s'])]
props = [p for p in props if p['_ws'] not in LISTS]

held = []
for p in list(props):
    if p['id'] in DROP: held.append((p, DROP[p['id']])); props.remove(p)
    elif p['tier'] == 'beyond' and p['id'] not in BEYOND_SHOWN: held.append((p, 'Beyond the eight-hour journey limit.')); props.remove(p)
pick = sorted([p for p in props if p['tier'] in ('main', 'stretch')], key=lambda p: (p['id'] not in KEEP, -p['_s']))
for p in pick[TARGET:]: held.append((p, 'Verified, but outside the best on our scoring.')); props.remove(p)
props.sort(key=lambda p: -p['_s'])

# ── Meta ───────────────────────────────────────────────────────────────────────────────
AWARDS = [
    ('overall', 'Best overall getaway', 'ellasfield-shepherd-hut', 'A private outdoor tub and your own infrared sauna, still free for New Year, under two hours away and comfortably inside budget. Nothing else combined all four.'),
    ('romantic', 'Most romantic', 'plumcot-halt-canterbury', 'A railway carriage with an indoor fireplace, a king-size bed and its own orchard garden, and a cathedral city you can walk to for dinner.'),
    ('retreat', 'Best private retreat', 'breathing-space-hickling', 'A log burner, a perfect guest score and the Norfolk Broads three minutes away, for £227.'),
    ('spa', 'Best spa experience', 'reveries-roeselare', 'The Deluxe room has its own sauna, included in the price, with Bruges and Ypres close by.'),
    ('bathroom', 'Best bathroom', 'maison-grandsire', 'A freestanding bath under tall windows, in one of the two rooms left. Ask for that one.'),
    ('cabin', 'Best woodland cabin', 'pheasant-field-cabin', 'A proper cabin at the edge of ancient woodland, with a covered verandah and no wifi.'),
    ('chateau', 'Best grand house', 'maes-y-neuadd', 'A country house in the hills above Harlech, with Portmeirion and the mountains of Eryri close by.'),
    ('uk', 'Best UK getaway', 'lazy-mare', 'A king-size bed and a log burner in a vintage horse truck, looking down a valley to the sea.'),
    ('europe', 'Best European getaway', 'hoeve-chartreuse-bruges', 'A restored farmstead ten minutes from the middle of Bruges, with free parking.'),
    ('area', 'Best surrounding area', 'gatekeepers-lodge-dyrham', 'Dyrham Park next door, Bath twenty minutes away and Castle Combe just up the road.'),
    ('value', 'Best value for money', 'readers-cabin', 'A book-lined cabin for £230, close enough that the petrol hardly counts.'),
    ('short', 'Best short journey', 'sevenoaks-view-studio', 'About an hour from Islington, with the whole Weald spread out below folding glass doors.'),
    ('road', 'Best road trip', 'jardin-sur-l-eau-amiens', 'A morning ferry, an easy run down the coast and a waterside room beside the island gardens of Amiens.'),
    ('nye', 'Best New Year\'s Eve atmosphere', 'englefield-guesthouse-goathland', 'The one stay with a published party and fireworks within walking distance. It is a separate ticket, and weather permitting.'),
    ('stretch', 'Best stretch-budget option', 'kerkhotel-biervliet', 'You sleep inside a converted village church, with stained glass and the organ loft still in place.'),
]
ids = {p['id']: p for p in props}
for a in AWARDS:
    if a[2] not in ids: problems.append('award points at missing ' + a[2])
n = lambda *t: sum(p['tier'] in t for p in props)
LABEL = {'uk-south': 'Southern England', 'uk-wales-west': 'Wales and the Wye', 'uk-north': 'Northern England', 'uk-east-mid': 'East and Midlands',
         'belgium-lux': 'Belgium', 'france': 'Northern France', 'nl-de': 'Netherlands and western Germany', 'unusual-direct': 'Unusual and direct-booking',
         'more-uk': 'Second search: UK', 'more-france': 'Second search: northern France', 'more-belgium': 'Second search: Belgium'}
allv = [p for p in props] + [h[0] for h in held]
cats = {}
for p in props:
    if p['tier'] in ('main', 'stretch'): cats[p['category']] = cats.get(p['category'], 0) + 1
meta = dict(
    builtAt=time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
    counts=dict(collection=n('main', 'stretch'), main=n('main'), stretch=n('stretch'), beyond=n('beyond'), unverified=n('unverified'),
                verifiedTotal=sum(p['availability']['status'] == 'verified' for p in allv), held=len(held),
                uk=sum(p['country'] == 'GB' and p['tier'] in ('main', 'stretch') for p in props), europe=sum(p['country'] != 'GB' and p['tier'] in ('main', 'stretch') for p in props), **{'cat:' + k: v for k, v in cats.items()}),
    coverage=[dict(workstream=k, label=v, verified=sum(p['_ws'] == k and p['availability']['status'] == 'verified' for p in allv), notes='') for k, v in LABEL.items()],
    shortfall=[
        'Private hot tubs were almost entirely sold out. Only a handful of places here have one, and some charge extra for it.',
        'Woodland cabins with a hot tub were mostly booked or needed a three-night stay.',
        'Sixteen cabins on the official Belgian Ardennes list came out at almost nine hours or more, door to door.',
        'The Ardennes, Limburg, the Eifel and Luxembourg fall outside eight hours once a ferry is included, and LeShuttle was £415 return.'],
    awards=[dict(key=a, title=b, id=c, reason=d) for a, b, c, d in AWARDS], itineraries=[],
    limitations=[
        'Prices and availability were read on 28 December 2026 and can change at any moment. Check the booking page before you decide.',
        'Drive times come from OpenStreetMap routing without live traffic. We add 10% by default, which you can change.',
        'Restaurant opening on 31 December is unconfirmed unless a place is marked confirmed.',
        'Fuel economy, traffic, rest stops and time to leave the ferry are estimates.',
        'Nearby places and some restaurants come from general knowledge of the area; only those marked confirmed were checked for New Year.',
        'Photographs are loaded from the original listings and belong to their owners.'])
for ws in LISTS: meta['counts'][ws] = sum(p['_ws'] == ws and p['tier'] in ('main', 'stretch') for p in extra)
for p in extra:
    print(p['_ws'], p['id'], round(p['_t']), p['_d'], p['tier'])
    p['list'] = p['_ws']
for p in props + extra:
    for k in ('_ws', '_s', '_t', '_d'): p.pop(k)

PHRASES = [
    (' 125 min free-flow from Calais ferry port.', ''),  # working notes that crept into the copy -> plain English
    ('£305 all-in, the best wellness value in the patch', 'A shared sauna and hot tub at a very low price'),
    ('the wow is the nave lounge downstairs. 125 min free-flow from Calais ferry port, the closest of the Dutch picks, but at about £406 room-only it is over the ceiling and pushes the whole trip past the £550 maximum.', 'the drama is in the nave lounge downstairs. At about £406 room-only it pushes the whole trip past your £550 maximum.'),
    (' BEYOND THE LIMIT: 175 min free-flow from Calais ferry port, and at £289 slightly over its ceiling.', ''),
    (' About 131 min free-flow from Calais ferry port (to Axel; exact address not captured).', ''),
    (' that surfaced for the exact dates on Natuurhuisje.nl', ' we found for these dates on Natuurhuisje.nl'),
    ('in the whole eastern/central patch at a sane price', 'in the east of England at a sensible price'),
    ('The only pick in this area with private-use wellness inside the budget.', 'The only place we found in Zeeland with a spa room to yourselves inside the budget.'),
    ('NOT confirmed for 31 Dec to 2 Jan:', 'Not confirmed for 31 December to 2 January:'), ('NOT VERIFIED:', 'Not verified:'),
    (', and I could not get the booking widget to show a price', ', and the booking page would not show a price'),
    ("Scores quoted are the owners' own claims; I did not open the Airbnb or Booking.com listings", "The review scores are the owners' own claims and have not been checked"),
    ('did not display a dated price without starting a booking, which I did not do', 'shows no dated price until you start a booking'),
    ('not stated in the part of the listing I read', 'not stated, so ask'), ('was not confirmed in my search', 'is not confirmed'),
    ('Booking scraper', 'Second automated reading'), ('(terms not captured)', '(check the terms)'), ('(exact address not captured)', ''),
    (" Recorded as 'shared' only because private use is unproven.", ''), ('location not confirmed, so recorded as none', 'but not where it is, so we have not counted it'),
    ('The one genuinely special building in this area', 'The most unusual building in the collection'),
    ('The one pick where you can walk to dinner and back.', 'You can walk to dinner and back.'),
]


for p in props:
    if p['id'] == 'mill-house-maescar': p['images'][0]['trim'] = True  # the original has thin black bars
    if any(p['id'] == h[0]['id'] for h in held): problems.append('held place still shown ' + p['id'])

RECHECKED = '2026-12-28T20:35:00Z'  # every place seen again on its live booking page, same price
for p in props:
    if p['booking']['platform'] != 'Vrbo': p['availability']['checkedAt'] = RECHECKED

def tidy(o, key=None):
    if isinstance(o, dict): return {k: tidy(v, k) for k, v in o.items()}
    if isinstance(o, list): return [tidy(v, key) for v in o]
    if isinstance(o, str) and key not in ('currency', 'url', 'sourceUrl', 'source', 'sources', 'id'):
        for a, b in PHRASES: o = o.replace(a, b)
        o = re.sub(r'(?<!\.)\.\.(?!\.)', '.', o)
        o = re.sub(r'\bGBP ?(?=\d)', '£', o); o = re.sub(r'\bEUR ?(?=\d)', '€', o)
        if key == 'bed': o = re.sub(r'^1 ', '', o).replace(' cm) bed', ' cm)').replace('cm)s', 'cm) beds')
    return o
props = tidy(props + extra)

os.makedirs(os.path.join(ROOT, 'src/data'), exist_ok=True); os.makedirs(os.path.join(ROOT, 'public/routes'), exist_ok=True)
for f in glob.glob(os.path.join(ROOT, 'public/routes/*.json')): os.remove(f)
W = lambda p, o: json.dump(o, open(os.path.join(ROOT, p), 'w'), ensure_ascii=False, indent=1 if p.startswith('src') else None, separators=None if p.startswith('src') else (',', ':'))
W('src/data/properties.json', props); W('src/data/transport.json', transport); W('src/data/meta.json', meta)
W('public/routes/_uk.json', uk_geo)
for p in props: W(f"public/routes/{p['id']}.json", geos[p['id']])
W('research/held-back.json', [dict(id=h['id'], name=h['name'], locality=h['locality'], url=h['booking']['url'], reason=r) for h, r in held])
for p in props:
    if p['room'].get('shower') is True: p['room']['shower'] = 'Yes'
    for k in ('whyGo', 'drawbacks'): p[k] = [v.rstrip('. ') for v in p[k]]
    for t in p['restaurants']: t['note'] = (t.get('note') or '').rstrip('. ') or None
for p in props:  # shape check: the components rely on these being plain text
    for k in ('sources', 'whyGo', 'drawbacks', 'tags'):
        if not all(isinstance(v, str) for v in p[k]): problems.append(f"{p['id']}: {k} has non-text entries")
    for k, v in {**p['room'], **p['wellness'], 'parking': p['parking'], 'privacy': p['privacy'], 'nye': p['nye']['summary']}.items():
        if isinstance(v, (dict, list)): problems.append(f"{p['id']}: {k} is not plain text")
print(meta['counts']); print('held', [(h['id'], r[:30]) for h, r in held]); print('PROBLEMS', problems)
