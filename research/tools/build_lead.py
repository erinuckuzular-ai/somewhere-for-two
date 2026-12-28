#!/usr/bin/env python3
"""Builds research/properties/{uk-south,uk-wales-west,belgium-lux}.json from the lead researcher's
live checks (Airbnb + Booking.com pages opened in a browser for 31 Dec 2026 - 2 Jan 2027, 2 adults).
Nearby places are geocoded with Nominatim (OpenStreetMap) and timed with the public OSRM router."""
import json, os, subprocess, sys, time, urllib.parse

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
CACHE = os.path.join(ROOT, 'raw', 'geocache.json')
geo = json.load(open(CACHE)) if os.path.exists(CACHE) else {}

AB_T = '2026-12-28T16:30:00Z'
BK_T = '2026-12-28T16:40:00Z'


def curl(url):
    return subprocess.run(['curl', '-s', '-m', '30', '-A', 'somewhere-for-two-research/1.0', url],
                          capture_output=True, text=True).stdout


def geocode(q, near):
    if q in geo:
        return geo[q]
    lat, lng = near
    vb = f'{lng-1.2},{lat+0.8},{lng+1.2},{lat-0.8}'
    out = curl('https://nominatim.openstreetmap.org/search?format=json&limit=1&bounded=1&viewbox=' + vb +
               '&q=' + urllib.parse.quote(q))
    time.sleep(1.1)
    try:
        j = json.loads(out)
        r = [float(j[0]['lat']), float(j[0]['lon'])] if j else None
    except Exception:
        r = None
    geo[q] = r
    json.dump(geo, open(CACHE, 'w'))
    return r


def drive(a, pts):
    coords = ';'.join(f'{p[1]},{p[0]}' for p in [a] + pts)
    out = curl(f'https://router.project-osrm.org/table/v1/driving/{coords}?sources=0&annotations=duration,distance')
    try:
        j = json.loads(out)
        return [(round(d / 60), round(m / 1000, 1)) for d, m in zip(j['durations'][0][1:], j['distances'][0][1:])]
    except Exception:
        return [(None, None)] * len(pts)


def ab(i):
    return f'https://www.airbnb.co.uk/rooms/{i}?check_in=2026-12-31&check_out=2027-01-02&adults=2'


def bk(slug):
    return (f'https://www.booking.com/hotel/{slug}.en-gb.html?checkin=2026-12-31&checkout=2027-01-02'
            '&group_adults=2&no_rooms=1&group_children=0')


def abi(i, paths, credit):
    return [{'url': f'https://a0.muscache.com/im/{p}?im_w=1200', 'credit': credit,
             'sourceUrl': f'https://www.airbnb.co.uk/rooms/{i}'} for p in paths.split()]


def bki(slug, pairs, credit):
    out = []
    for p in pairs.split():
        f, k = p.split('~')
        out.append({'url': f'https://cf.bstatic.com/xdata/images/hotel/max1024x768/{f}?k={k}', 'credit': credit,
                    'sourceUrl': f'https://www.booking.com/hotel/{slug}.en-gb.html'})
    return out


UNV = 'Opening over New Year not confirmed. Check before you go.'
ENG_FW = ('Private fireworks are legal on private land in England and Wales until 01:00 on New Year\'s Eve, '
          'but almost every rental bans them. Ask the host before assuming.')
BE_FW = ('Belgian fireworks rules are set by each municipality and many ban private fireworks outright. '
         'Do not bring any.')

P = []


def add(ws, **k):
    k['_ws'] = ws
    P.append(k)


# ───────────────────────────── UK SOUTH ─────────────────────────────
add('uk-south', id='swan-inn-swinbrook', name='The Swan Inn', unit='Double Room with bath (inn or stone barn)',
    country='GB', region='Cotswolds, Oxfordshire', locality='Swinbrook, near Burford', lat=51.80477, lng=-1.59216,
    type='Historic inn', cat='village-retreats',
    tags=['riverside', 'log fires', 'breakfast included', 'pub downstairs', 'bathtub', 'historic'],
    distinctive='A 16th-century wisteria-clad inn on the bank of the Windrush, once owned by the Mitford family.',
    summary='A honey-stone Cotswold inn beside the River Windrush with flagstone floors, log fires and an oak-framed dining room. Rooms are in the inn or its converted barn, and breakfast is included. You can eat, drink champagne and walk upstairs to bed.',
    why=['Dinner, fireside and bed under one roof, so nobody drives on New Year\'s Eve',
         'Riverside village setting five minutes from Burford', 'Room has a bath and an extra-large double bed',
         'Booking.com score 9.3 from 740 reviews'],
    draw=['Last room at this price when checked; non-refundable', 'A room above a busy pub, not a private hideaway',
          'No hot tub or spa', 'The inn\'s own New Year\'s Eve dinner arrangements were not confirmed'],
    platform='Booking.com', url=bk('gb/swan-inn'), price=478, incl='Taxes and charges; breakfast included',
    cancel='Non-refundable, pay online', left=1, t=BK_T,
    ev='Booking.com rooms table for 31 Dec to 2 Jan listed "Double Room" at £478 with "We have 1 left".',
    rev=(9.3, 10, 740, 'Booking.com'), bed='Extra-large double (super king)', bath='Ensuite bathroom with bath',
    tub=True, shower='Not stated', heat='Central heating (historic inn)', kitchen='None (tea and coffee tray)',
    size=25, parking='Free parking at the inn', privacy='Hotel room in a pub with rooms',
    well=dict(fireplace='Log fires in the bar and dining rooms (shared)', notes='No spa facilities.'),
    cin='16:00-22:00', cout='09:00-10:00',
    imgs=bki('gb/swan-inn', '26102260.jpg~5a232d92439f3be6d1b792123cfe5086cb1aa45e29ff54cdc7e1482decfbd74d 26102240.jpg~61625c35b4b8a13ace37cf080371151628a7b8b4ae8a8b6a284c34abfec80f87 26102394.jpg~ec5b5417d5a232279179a65c0290d4115d98f6570f7607a4d6c262bb61f152a6 15203997.jpg~d28ad60794d88f7919d5407d6d293ebc2100d82b4c47c4389e956f2e2bacc8f0 26102233.jpg~c038ba91d902b1a2d1de256a471e387a5d7b7af540f0fb542d4f812629abbd18', 'The Swan Inn Swinbrook via Booking.com'),
    near=[('Burford', 'Burford, Oxfordshire', 'town', 'Steep medieval high street of antique shops and tearooms.'),
          ('Minster Lovell Hall ruins', 'Minster Lovell Hall', 'historic', 'Riverside ruin of a 15th-century manor. Free and open any reasonable daylight hour.'),
          ('Bourton-on-the-Water', 'Bourton-on-the-Water', 'village', 'Low stone bridges over the Windrush; quieter in midwinter.'),
          ('Blenheim Palace', 'Blenheim Palace, Woodstock', 'historic', 'Palace and park. Winter opening days need checking.')],
    rest=[('The Swan Inn restaurant', None, 'On site. Listing describes award-winning cooking.'),
          ('The Lamb Inn, Burford', 'The Lamb Inn, Sheep Street, Burford', 'Old coaching inn with fires and a dining room.')],
    nye='A pub New Year: dinner downstairs, the bar until midnight and a short walk to the churchyard and river for a quiet toast. No public fireworks display was found for Swinbrook or Burford.',
    fw=('unverified', 'No confirmed public display nearby. ' + ENG_FW),
    sc=dict(quality=8.5, romance=8, wellness=4, area=9, nye=7.5))

add('uk-south', id='plough-inn-finstock', name='The Plough Inn', unit='Deluxe Double Room',
    country='GB', region='Cotswolds, Oxfordshire', locality='Finstock, near Charlbury', lat=51.84271, lng=-1.47655,
    type='Village inn with rooms', cat='village-retreats',
    tags=['thatched pub', 'village', 'restaurant on site', 'edge of Wychwood Forest'],
    distinctive='A thatched village pub on the edge of Wychwood Forest with a handful of freshly fitted rooms.',
    summary='A historic thatched inn in a small Oxfordshire village, with a restaurant serving British cooking and compact, newly finished rooms off a courtyard. Under two hours from Islington.',
    why=['One of the shortest drives in the collection', 'Restaurant and bar on site',
         'Booking.com score 9.4 from 478 reviews', 'Pay at the property, no prepayment'],
    draw=['Compact room (about 16 m²) with a standard double bed', 'Breakfast is £15 extra per person',
          'Cancelling costs 50%', 'No bath, fire or spa in the room'],
    platform='Booking.com', url=bk('gb/the-plough-inn-cabins-finstock'), price=347,
    incl='Taxes and charges. Breakfast £15 per person extra (optional).', cancel='Costs 50% to cancel; pay at the property',
    left=1, t=BK_T, ev='Booking.com rooms table listed "Deluxe Double Room" at £347 for the dates with "We have 1 left".',
    rev=(9.4, 10, 478, 'Booking.com'), bed='Double', bath='Private bathroom', tub=None, shower='Shower',
    heat='Heating and air conditioning', kitchen='Coffee machine only', size=16, parking='Free parking',
    privacy='Room with private entrance off the pub courtyard',
    well=dict(fireplace='Pub fire (shared)', notes='No spa facilities.'), cin='15:00-21:00', cout='08:00-10:00',
    imgs=bki('gb/the-plough-inn-cabins-finstock', '494032760.jpg~1b94240fbf95ff352392366ab287c558919a8d358f00790bdc74e334222ae40e 908337594.jpg~4e0d81e407f2196377d3f3d6f64aa6d5e12d184640ed1e43698f1985658f0013 494032729.jpg~bf50bbe978008dcc16284ba3fbbc698153b421a6eb0b6b9aa642d6de74db2f57 494032690.jpg~6c913eb95867179c5f06b41786c7eed4da308a769ad76f899a969391cabfb899 494032668.jpg~61bee1407bfeab051ceebf0e6cbec9fd7bcefa106396f6ffeb78a28ffa3d6c30', 'The Plough Inn Finstock via Booking.com'),
    near=[('Charlbury', 'Charlbury, Oxfordshire', 'village', 'Small stone town above the Evenlode with good pubs.'),
          ('Blenheim Palace and Woodstock', 'Woodstock, Oxfordshire', 'historic', 'Georgian town at the palace gates.'),
          ('Burford', 'Burford, Oxfordshire', 'town', 'Medieval wool town on a hill.'),
          ('Chipping Norton', 'Chipping Norton', 'town', 'Highest town in Oxfordshire; cafés and a bookshop.')],
    rest=[('The Plough Inn', None, 'On site. British menu with vegetarian and vegan choices.'),
          ('The Bull, Charlbury', 'The Bull, Sheep Street, Charlbury', 'Well-regarded dining pub.')],
    nye='A village-pub New Year with the bar a few steps from your door. No public fireworks were found locally.',
    fw=('unverified', 'No confirmed public display nearby. ' + ENG_FW),
    sc=dict(quality=7.5, romance=7, wellness=3, area=8.5, nye=7))

add('uk-south', id='plumcot-halt-canterbury', name='Plumcot Halt', unit='Converted railway carriage (whole carriage)',
    country='GB', region='Kent', locality='Canterbury', lat=51.2704, lng=1.06458,
    type='Converted railway carriage', cat='architectural-unusual',
    tags=['railway carriage', 'wood burner', 'king bed', 'private garden', 'walk to city'],
    distinctive='A restored railway carriage in its own wildflower and orchard garden, walking distance from Canterbury Cathedral.',
    summary='A railway carriage turned into a one-bedroom hideaway with a king-size bed, wood burner, kitchen and private garden. You get a private, quirky base with a cathedral city on foot, so dinner out needs no driving.',
    why=['Genuinely unusual and entirely private', 'Wood-burning stove and king-size bed',
         'Walk to Canterbury for dinner and midnight', 'Only about 1 h 30 from Islington'],
    draw=['Non-refundable and the host must accept the request (24 h)', 'Steps up to the carriage',
          'No hot tub or bath', 'At the top of the UK budget once fuel is added'],
    platform='Airbnb', url=ab('51556549'), price=443, incl='Airbnb total for the stay including cleaning and service fees',
    cancel='Non-refundable', left=None, t=AB_T,
    ev='Listing page with the dates applied showed "£443 total" and a Reserve button.',
    rev=(4.97, 5, 34, 'Airbnb'), bed='King', bath='Private bathroom in the carriage', tub=None, shower='Shower',
    heat='Heating plus wood burner', kitchen='Kitchen', size=None, parking='Free driveway parking for one car',
    privacy='Entire carriage with private garden',
    well=dict(fireplace='Wood-burning stove (private)', notes='No hot tub.'), cin='Request to book', cout='Not stated',
    imgs=abi('51556549', 'pictures/prohost-api/Hosting-51556549/original/559ef8e7-4427-4d24-a158-fb197ab25beb.jpeg pictures/hosting/Hosting-51556549/original/a9374f37-151f-415a-a38c-e2f3ee347d37.jpeg pictures/prohost-api/Hosting-51556549/original/e6a9b98c-3567-4497-95a3-6f11df041bc1.jpeg pictures/prohost-api/Hosting-51556549/original/76988d83-a71b-4a8c-8ae3-f9ded65d70db.jpeg pictures/prohost-api/Hosting-51556549/original/b6f93e20-1883-4da6-8a0b-0c69060f7543.jpeg', 'Host photo via Airbnb'),
    near=[('Canterbury Cathedral', 'Canterbury Cathedral', 'historic', 'Check service and visitor times for 31 Dec and 1 Jan.'),
          ('Whitstable harbour', 'Whitstable Harbour', 'coast', 'Oyster town with a shingle beach for a New Year\'s Day walk.'),
          ('Blean Woods', 'Blean Woods National Nature Reserve', 'nature', 'Ancient woodland trails just outside the city.'),
          ('Faversham', 'Faversham, Kent', 'town', 'Creekside market town and home of Shepherd Neame.')],
    rest=[('The Goods Shed', 'The Goods Shed, Canterbury', 'Farmers\' market hall with a restaurant, next to Canterbury West.'),
          ('The Fordwich Arms', 'Fordwich Arms, Fordwich', 'Michelin-starred riverside pub. Book well ahead.')],
    nye='Light the stove, walk into Canterbury for dinner and be back in the carriage with champagne for midnight. No city fireworks display was confirmed.',
    fw=('unverified', 'No confirmed public display in Canterbury was found. ' + ENG_FW),
    sc=dict(quality=8.5, romance=8.5, wellness=5, area=8.5, nye=7.5))

add('uk-south', id='shingle-shack-dungeness', name='Shingle Shack', unit='Detached guest house',
    country='GB', region='Kent coast', locality='Dungeness, Romney Marsh', lat=50.95533, lng=0.93841,
    type='Coastal cabin', cat='lakeside-waterfront',
    tags=['shingle desert', 'sea', 'big skies', 'private deck', 'self check-in'],
    distinctive='A contemporary shack on the edge of Dungeness\'s shingle desert, two minutes from the beach.',
    summary='A detached, bright little house on Britain\'s strangest and most cinematic stretch of coast, with a private deck looking across the shingle. The beach is a two-minute walk and the miniature railway runs past the bottom of the garden.',
    why=['Unlike anywhere else in England: lighthouses, fishing boats and huge skies', 'Private deck for sunset and midnight',
         'Airbnb 4.95 from 483 reviews, cleanliness 5.0', 'Self check-in and instant book'],
    draw=['Stark landscape with a nuclear power station on the horizon', 'No fireplace, bath or hot tub',
          'Very little open nearby on New Year\'s Day', 'Exposed and windy in winter'],
    platform='Airbnb', url=ab('22073319'), price=320, incl='Airbnb total for the stay including cleaning and service fees',
    cancel='Partial refund if cancelled before check-in', left=None, t=AB_T,
    ev='Listing page with the dates applied showed "£320 total" and a Reserve button ("Rare find").',
    rev=(4.95, 5, 483, 'Airbnb'), bed='Queen', bath='Private shower room', tub=False, shower='Shower',
    heat='Heating', kitchen='Full kitchen', size=None, parking='Free parking on site for one car',
    privacy='Entire detached house with private access',
    well=dict(notes='No wellness facilities. The draw is the sea and the sky.'), cin='15:00-21:00', cout='10:00',
    imgs=abi('22073319', 'pictures/e3c45450-91d2-4568-909c-571f6de318c8.jpg pictures/26ceb8c2-b82e-4766-9bb2-d2850fc252fe.jpg pictures/2a4d4d29-4496-4569-8a57-31c61545c2de.jpg pictures/13d02406-10fa-4fb6-8fff-f85df70ffcdb.jpg pictures/f27a8c1f-8286-4ecf-9543-a8d7cb41feed.jpg', 'Host photo via Airbnb'),
    near=[('Dungeness Old Lighthouse and Prospect Cottage', 'Old Lighthouse, Dungeness', 'landmark', 'Walk the shingle past Derek Jarman\'s garden. Always open to walk by.'),
          ('RSPB Dungeness', 'RSPB Dungeness', 'nature', 'Lagoons and hides for winter wildfowl.'),
          ('Rye', 'Rye, East Sussex', 'town', 'Cobbled Mermaid Street, antique shops and old inns.'),
          ('Camber Sands', 'Camber Sands', 'coast', 'Miles of dunes and sand for a New Year\'s Day walk.')],
    rest=[('The Pilot Inn', 'The Pilot Inn, Dungeness', 'Fish and chips pub on the shingle.'),
          ('The George in Rye', 'The George in Rye', 'Coaching inn with a grill restaurant.')],
    nye='A private, elemental New Year: cook in, wrap up and take a bottle onto the deck under a very dark sky. There is no organised celebration at Dungeness.',
    fw=('unverified', 'No public display. Dungeness is a National Nature Reserve, so do not light fireworks there.'),
    sc=dict(quality=8, romance=8, wellness=3, area=8, nye=6.5))

add('uk-south', id='ellasfield-shepherd-hut', name='Ellasfield Shepherd Hut', unit='Shepherd hut with private tub and sauna',
    country='GB', region='West Sussex', locality='Billingshurst', lat=51.01515, lng=-0.45035,
    type='Luxury shepherd hut', cat='hot-tub-retreats',
    tags=['private hot tub', 'private sauna', 'king bed', 'fire pit', 'dog friendly'],
    distinctive='A shepherd hut with its own outdoor tub and private infrared sauna, among horses and pigs in the Sussex Weald.',
    summary='One of the very few private hot tub stays still bookable for New Year\'s Eve. A well-finished hut with a king bed, one and a half bathrooms, a private outdoor tub, an infrared sauna and a fire pit, under 50 miles from Islington.',
    why=['Private outdoor tub and private sauna, both yours alone', 'Airbnb 4.99 from 102 reviews, cleanliness 5.0',
         'King bed and proper indoor bathroom', 'The shortest drive of any hot tub stay found'],
    draw=['Non-refundable', 'Kitchenette only, no full kitchen', 'No TV; a working smallholding with animals nearby',
          'Listing says the tub is "open specific hours": check the hours with the host'],
    platform='Airbnb', url=ab('31868019'), price=400, incl='Airbnb total for the stay including cleaning and service fees',
    cancel='Non-refundable', left=None, t=AB_T,
    ev='Listing page with the dates applied showed "£400 total" and a Reserve button.',
    rev=(4.99, 5, 102, 'Airbnb'), bed='King', bath='1.5 private bathrooms', tub=None, shower='Shower',
    heat='Heating', kitchen='Kitchenette', size=None, parking='Free parking on site', privacy='Entire hut, private outdoor space',
    well=dict(hotTub='Private outdoor tub, listed as available all year at set hours', sauna='Private infrared sauna',
              fireplace='Outdoor fire pit', included=True, openOverNewYear=None,
              notes='Tub and sauna are part of the listing price. Winter and New Year hours not confirmed.'),
    cin='15:00-20:00', cout='10:00',
    imgs=abi('31868019', 'pictures/hosting/Hosting-31868019/original/3525b29d-1f06-473a-aa1d-bb4b5f185ed9.jpeg pictures/hosting/Hosting-31868019/original/18dec1e8-3d68-4d78-8365-85f809c51585.jpeg pictures/hosting/Hosting-31868019/original/8db5a886-500f-42a7-889e-f43e82432618.jpeg pictures/hosting/Hosting-31868019/original/1a74dc8b-9fa1-4a26-8485-26ff6439e390.jpeg pictures/hosting/Hosting-31868019/original/fbf4e04a-13ee-4c74-a299-852370a824a0.jpeg', 'Host photo via Airbnb'),
    near=[('Petworth', 'Petworth, West Sussex', 'town', 'Antique shops and the National Trust\'s Petworth Park.'),
          ('Arundel', 'Arundel, West Sussex', 'town', 'Castle skyline, river walks and cafés.'),
          ('Amberley and the South Downs Way', 'Amberley, West Sussex', 'nature', 'Thatched village under the Downs.'),
          ('RSPB Pulborough Brooks', 'RSPB Pulborough Brooks', 'nature', 'Wetland trails with winter birdlife.')],
    rest=[('The Angel Inn, Petworth', 'The Angel Inn, Petworth', 'Old inn with open fires.'),
          ('The Horse Guards Inn, Tillington', 'Horse Guards Inn, Tillington', 'Much-liked dining pub near Petworth.')],
    nye='The private version of New Year: pub lunch, then back for the sauna, the tub and the fire pit with a bottle at midnight.',
    fw=('unverified', 'No public display found. Fireworks are unsuitable here because of the livestock.'),
    sc=dict(quality=8.5, romance=9, wellness=9.5, area=7.5, nye=8))

add('uk-south', id='mendip-magic-cottage', name='Mendip Magic', unit='Two-bedroom cottage',
    country='GB', region='Somerset', locality='High Littleton, between Bath and Wells', lat=51.32162, lng=-2.50905,
    type='Country cottage', cat='hidden-gems',
    tags=['log fire', 'shared hot tub', 'shared sauna', 'bath', 'near Bath'],
    distinctive='A cottage with a real log fire and an on-site hot tub and Finnish sauna, for £231.',
    summary='A simple, cosy stone cottage in the countryside between Bath, Bristol and Wells. Real log fire, bath, full kitchen, and a hot tub and sauna shared with the neighbouring cottages. The cheapest stay in the collection with a fire and hot water to soak in.',
    why=['Exceptional price for a whole cottage', 'Log fire, bath, hot tub and sauna', 'Bath is about 25 minutes away',
         'Instant book'],
    draw=['Hot tub and sauna are shared with other cottages', 'Interiors are homely, not designed',
          'Main bedroom has a standard double; the second has twin beds', 'Cleanliness 4.9, a touch below the best here'],
    platform='Airbnb', url=ab('674103'), price=231, incl='Airbnb total for the stay including cleaning and service fees',
    cancel='See listing', left=None, t=AB_T,
    ev='Listing page with the dates applied showed "£231 total" and a Reserve button.',
    rev=(4.91, 5, 67, 'Airbnb'), bed='Double (plus a twin room)', bath='Two bathrooms, one with bath', tub=True,
    shower='Shower', heat='Heating plus log fire', kitchen='Full kitchen', size=None, parking='Free parking on site',
    privacy='Entire cottage; shared grounds and spa',
    well=dict(hotTub='Shared on-site hot tub', sauna='Shared Finnish sauna', fireplace='Real log fire (private)',
              included=True, openOverNewYear=None, notes='Shared facilities. Booking slots and New Year hours not confirmed.'),
    cin='After 16:00', cout='10:00',
    imgs=abi('674103', 'pictures/c1c408d0-699f-45b9-922d-328dcc8a05f0.jpg pictures/f20bf7d0-16ab-4f23-9630-ddf0f54193bc.jpg pictures/a4520dea-1e96-4f69-872e-1c0aac35905a.jpg pictures/f9bc21f9-fccb-421c-ac3d-7535b950de9d.jpg pictures/d8e93794-86ea-45ad-8903-1487989611c8.jpg', 'Host photo via Airbnb'),
    near=[('Bath', 'Bath Abbey', 'town', 'Georgian crescents, the Abbey and the Roman Baths.'),
          ('Wells Cathedral', 'Wells Cathedral', 'historic', 'England\'s smallest city and its moated Bishop\'s Palace.'),
          ('Chew Valley Lake', 'Chew Valley Lake', 'nature', 'Lakeside walks ten minutes away.'),
          ('Cheddar Gorge', 'Cheddar Gorge', 'nature', 'A dramatic drive through the gorge.')],
    rest=[('The Pony Chew Valley', 'The Pony Chew Valley, Chew Magna', 'Farm-to-table restaurant with valley views.')],
    nye='Cook, light the fire and use the hot tub; or drive into Bath for dinner. No village display was found.',
    fw=('unverified', 'No confirmed public display nearby. ' + ENG_FW),
    sc=dict(quality=6.5, romance=7, wellness=7.5, area=8.5, nye=7))

add('uk-south', id='waterfield-house-dorset', name='Waterfield House', unit='Suite with River View',
    country='GB', region='Dorset', locality='Bradford Peverell, near Dorchester', lat=50.73756, lng=-2.48946,
    type='Riverside B&B (adults only)', cat='lakeside-waterfront',
    tags=['river view', 'balcony', 'adults only', 'breakfast included', 'Hardy country'],
    distinctive='A balcony suite above the River Frome in an adults-only house scoring 9.8 from 217 guests.',
    summary='A four-star, adults-only B&B in a Frome valley village outside Dorchester. The suite has a large double bed, balcony and river and garden views, and a very highly rated breakfast is included.',
    why=['One of the highest review scores in the whole search: 9.8 from 217', 'River-view suite with balcony',
         'Adults only and very quiet', 'Jurassic Coast within half an hour'],
    draw=['About three hours\' drive each way', 'A B&B with hosts on site, not a private hideaway', 'No kitchen, fire or spa',
          'You will need to drive to dinner'],
    platform='Booking.com', url=bk('gb/waterfield-house'), price=330, incl='Taxes and charges; breakfast included',
    cancel='Partially refundable (a fully refundable rate was £356 until 29 Dec)', left=None, t=BK_T,
    ev='Booking.com rooms table listed "Suite with River View" at £330 for the dates.',
    rev=(9.8, 10, 217, 'Booking.com'), bed='Large double (king)', bath='Private bathroom', tub=None, shower='Not stated',
    heat='Central heating', kitchen='Coffee machine only', size=30, parking='Free private parking on site',
    privacy='Suite in a small B&B', well=dict(notes='No spa facilities.'), cin='15:30-20:30', cout='11:00',
    imgs=bki('gb/waterfield-house', '363214687.jpg~6736c7c60962f613cee4c86044603ca53472993090b6e15f0422d5d05d3e962a 684906681.jpg~6d1f0427ac6c27ddc1af391db36e0a22959791925dfbe0cbdb9c735060a2abc1 684916333.jpg~7660f859aaf924a7823bd43041943eeb3d0bd116d8ea092bf28647727ea796a6 684915467.jpg~a19b16a760c2cab14aa8d445cac9576bc53efb4a77d932d1b3fcbea123a511ce 684913289.jpg~4348d637454d2fd5eb4ef5bd86a45e7c2f68cf125436ae1f38605bec8f6e117a', 'Waterfield House via Booking.com'),
    near=[('Dorchester', 'Dorchester, Dorset', 'town', 'Thomas Hardy\'s Casterbridge: museums, cafés and restaurants.'),
          ('Cerne Abbas Giant', 'Cerne Abbas', 'village', 'Chalk giant and one of Dorset\'s prettiest villages.'),
          ('Maiden Castle', 'Maiden Castle, Dorset', 'historic', 'Vast Iron Age hillfort. Free, open daylight hours.'),
          ('Lulworth Cove and Durdle Door', 'Lulworth Cove', 'coast', 'The classic Jurassic Coast walk.')],
    rest=[('Yalbury Cottage', 'Yalbury Cottage, Lower Bockhampton', 'Thatched restaurant near Hardy\'s birthplace.')],
    nye='Dinner in Dorchester, then a quiet midnight on the balcony above the river. No public display was confirmed locally.',
    fw=('unverified', 'No confirmed public display nearby. ' + ENG_FW),
    sc=dict(quality=8.5, romance=8, wellness=4, area=8.5, nye=6.5))

add('uk-south', id='cross-at-croscombe', name='The Cross at Croscombe', unit='Double Room',
    country='GB', region='Somerset', locality='Croscombe, near Wells', lat=51.19689, lng=-2.58747,
    type='Historic village B&B', cat='village-retreats',
    tags=['historic house', 'village', 'breakfast included', 'near Wells', 'free cancellation'],
    distinctive='A historic house in a stone village between Wells and Shepton Mallet, scoring 9.7.',
    summary='A small bed and breakfast in a historic building with a garden and a cosy bar, in a village with a proper pub. Wells Cathedral is ten minutes away. Breakfast is included.',
    why=['Booking.com 9.7 from 179 reviews', 'Wells, Glastonbury and Cheddar all close', 'Village pub within a short walk',
         'Pay at the property'],
    draw=['Standard double bed, simple room', 'Free cancellation ended on 29 Dec, so treat it as non-refundable now',
          'No fire, bath or spa in the room', 'About three hours from Islington'],
    platform='Booking.com', url=bk('gb/the-cross-at-croscombe'), price=280, incl='Taxes and charges; breakfast included',
    cancel='Free cancellation before 29 Dec 2026; pay at the property', left=2, t=BK_T,
    ev='Booking.com rooms table listed "Double Room" at £280 for two with "We have 2 left".',
    rev=(9.7, 10, 179, 'Booking.com'), bed='Double', bath='Ensuite bathroom', tub=None, shower='Not stated',
    heat='Central heating', kitchen='None', size=None, parking='Free parking', privacy='Room in a small B&B',
    well=dict(notes='No spa facilities.'), cin='16:00-19:00', cout='10:30',
    imgs=bki('gb/the-cross-at-croscombe', '34661059.jpg~81f3bc95e6eb9a82b743c9c78637929bab1cf7176ef4de7157e91cab2a85ae96 350641246.jpg~b1e42bb5f00b4835f93eb316f7a7987d5507d8257e082391bd36964dde2e5d87 350641166.jpg~3f70b6dd46019d5e4564c5c17f580c0b8e06a4e5d395fd587ce0417a6739ad4a 350640996.jpg~5d99851a0215276e0ff391b80efa77f5addb426110b53eca3c1cba1139c67329 350641060.jpg~a2ae0f11e368a19a94beab754a372f9eb1f0cba05a672571caff28e7887d7de1', 'The Cross at Croscombe via Booking.com'),
    near=[('Wells Cathedral and Vicars\' Close', 'Wells Cathedral', 'historic', 'Check visiting and service times over New Year.'),
          ('Glastonbury Tor', 'Glastonbury Tor', 'viewpoint', 'A New Year\'s Day climb with a view over the Levels. Always open.'),
          ('Cheddar Gorge', 'Cheddar Gorge', 'nature', 'Scenic drive and cliff-top walk.'),
          ('Wookey Hole', 'Wookey Hole', 'attraction', 'Caves and paper mill.')],
    rest=[('The George Inn, Croscombe', 'The George Inn, Croscombe', 'The village pub, a short walk away.')],
    nye='A village New Year: the pub for the evening and a short walk home. No public display was confirmed in Wells.',
    fw=('unverified', 'No confirmed public display nearby. ' + ENG_FW),
    sc=dict(quality=7.5, romance=7, wellness=3, area=9, nye=7))

add('uk-south', id='pheasant-field-cabin', name='The Pheasant Field', unit='Woodland cabin (studio)',
    country='GB', region='East Sussex', locality='Sedlescombe, High Weald', lat=50.9198, lng=0.51052,
    type='Woodland cabin', cat='woodland-cabins',
    tags=['woodland', 'verandah', 'fire pit', 'reservoir view', 'off grid feel', 'no wifi'],
    distinctive='A timber cabin on the edge of ancient Brede High Woods with a covered verandah, fire pit and reservoir views.',
    summary='The private woodland cabin the brief asked for: a studio cabin in the High Weald with a sheltered verandah, fire pit and grill, looking out to a reservoir. No wifi and no TV, by design.',
    why=['A real cabin in the woods, entirely private', 'Covered verandah and fire pit for midnight',
         'Airbnb 5.0 from 15 reviews', 'About 1 h 40 from Islington; Rye and Battle nearby'],
    draw=['Small review count (15) and value rated 4.6', 'No wifi, no TV, no hairdryer', 'Standard double bed; small kitchen',
          'No indoor fireplace or hot tub'],
    platform='Airbnb', url=ab('46521770'), price=393, incl='Airbnb total for the stay including cleaning and service fees',
    cancel='See listing', left=None, t=AB_T,
    ev='Listing page with the dates applied showed "£393 total" and a Reserve button.',
    rev=(5.0, 5, 15, 'Airbnb'), bed='Double', bath='Private bathroom', tub=None, shower='Shower', heat='Heating',
    kitchen='Small kitchen (two hobs, small oven, fridge)', size=None, parking='Free parking, one space',
    privacy='Entire cabin with private verandah',
    well=dict(fireplace='Outdoor fire pit', notes='No hot tub.'), cin='See listing', cout='See listing',
    imgs=abi('46521770', 'pictures/miso/Hosting-46521770/original/c94156e0-4f21-4dd1-b953-c91a0f35dd44.jpeg pictures/miso/Hosting-46521770/original/8c674258-37ea-4938-8bc8-c7dba1f2b459.jpeg pictures/miso/Hosting-46521770/original/d74c3494-6feb-455a-93bc-e1781eee91cf.jpeg pictures/miso/Hosting-46521770/original/d0639a6e-66c0-4d2e-a25d-149e8f65bc5f.jpeg pictures/miso/Hosting-46521770/original/849b23b6-cbce-4b24-a6c0-a7ed41bd32a9.jpeg', 'Host photo via Airbnb'),
    near=[('Battle Abbey', 'Battle Abbey', 'historic', 'The 1066 battlefield. Winter opening days need checking.'),
          ('Rye', 'Rye, East Sussex', 'town', 'Cobbled lanes, old inns and antique shops.'),
          ('Bodiam Castle', 'Bodiam Castle', 'historic', 'Moated castle. National Trust winter hours need checking.'),
          ('Hastings Old Town', 'Hastings Old Town', 'town', 'Fishing beach, net huts and good restaurants.')],
    rest=[('The Queen\'s Head, Sedlescombe', 'Queens Head, Sedlescombe', 'Village green pub.')],
    nye='Bring supper and champagne, light the fire pit and see the year in from the verandah.',
    fw=('unverified', 'No public display found. Do not use fireworks in or near the woods.'),
    sc=dict(quality=7.5, romance=8.5, wellness=4, area=8, nye=7.5))

add('uk-south', id='poachers-cottage-dorset', name='Poacher\'s Cottage', unit='Whole cottage (one bedroom in use for two guests)',
    country='GB', region='Dorset', locality='Buckland Newton, Blackmore Vale', lat=50.84383, lng=-2.44396,
    type='Country cottage', cat='countryside-cottages',
    tags=['wood burner', 'king bed', 'garden view', 'village', 'instant book'],
    distinctive='A renovated Dorset cottage with a wood burner and king bed, discounted when only one bedroom is used.',
    summary='One of four carefully renovated cottages around a well-stocked country garden in a quiet Dorset village. Wood-burning stove, king bed, full kitchen and central heating. The price reflects a two-guest discount with one bedroom in use.',
    why=['Your own cottage with a wood burner', 'King bed, full kitchen, central heating', 'Airbnb 5.0, cleanliness 5.0',
         'Cerne Abbas and Sherborne close by'],
    draw=['Only seven reviews so far', 'Non-refundable', 'Three hours from Islington', 'The heated pool is closed in winter'],
    platform='Airbnb', url=ab('851386164966567060'), price=393,
    incl='Airbnb total for the stay including cleaning and service fees', cancel='Non-refundable', left=None, t=AB_T,
    ev='Listing page with the dates applied showed "£393 total" and a Reserve button.',
    rev=(5.0, 5, 7, 'Airbnb'), bed='King', bath='1.5 bathrooms', tub=None, shower='Shower',
    heat='Central heating plus wood burner', kitchen='Full kitchen', size=None, parking='Free driveway parking, one space',
    privacy='Entire cottage; shared garden',
    well=dict(fireplace='Wood-burning stove (private)', pool='Shared outdoor pool, May to September only',
              notes='Pool closed in winter.'), cin='Instant book', cout='See listing',
    imgs=abi('851386164966567060', 'pictures/hosting/Hosting-U3RheVN1cHBseUxpc3Rpbmc6ODUxMzg2MTY0OTY2NTY3MDYw/original/ddf4fba9-b1fd-4eab-9ec5-f2b96a32fec3.jpeg pictures/hosting/Hosting-U3RheVN1cHBseUxpc3Rpbmc6ODUxMzg2MTY0OTY2NTY3MDYw/original/d017206d-956f-4747-a1fe-5681ac8f9bf1.jpeg pictures/miso/Hosting-851386164966567060/original/a70bb54c-d1c3-4f27-9ae2-1456edb71941.jpeg pictures/hosting/Hosting-U3RheVN1cHBseUxpc3Rpbmc6ODUxMzg2MTY0OTY2NTY3MDYw/original/a60b9170-16b8-4a86-b5d5-d466e8f6a6b3.jpeg pictures/hosting/Hosting-U3RheVN1cHBseUxpc3Rpbmc6ODUxMzg2MTY0OTY2NTY3MDYw/original/707efeaf-5a9d-4635-88d9-76c59e1dd8da.jpeg', 'Host photo via Airbnb'),
    near=[('Cerne Abbas', 'Cerne Abbas', 'village', 'The chalk giant and a handsome village street.'),
          ('Sherborne', 'Sherborne Abbey', 'town', 'Golden-stone abbey town with two castles.'),
          ('Dorchester', 'Dorchester, Dorset', 'town', 'County town with restaurants and museums.'),
          ('Bulbarrow Hill', 'Bulbarrow Hill', 'viewpoint', 'One of Dorset\'s widest views.')],
    rest=[('Brace of Pheasants, Plush', 'Brace of Pheasants, Plush', 'Thatched dining pub in the next valley.')],
    nye='A stay-in New Year by the stove with your own kitchen.',
    fw=('unverified', 'No confirmed public display nearby. ' + ENG_FW),
    sc=dict(quality=8, romance=8, wellness=5, area=8, nye=7))

add('uk-south', id='hundred-acre-studio', name='Hundred Acre Studio', unit='Self-contained studio cottage',
    country='GB', region='East Sussex', locality='Maresfield, Ashdown Forest', lat=51.03587, lng=0.09294,
    type='Studio cottage', cat='hidden-gems',
    tags=['Ashdown Forest', 'private garden', 'espresso machine', 'under 90 minutes'],
    distinctive='A studio retreat on the edge of Winnie-the-Pooh\'s forest with 333 near-perfect reviews.',
    summary='A self-contained cottage studio with its own garden and patio beside Ashdown Forest. Simple, spotless and very well loved, and little more than fifty miles from Islington.',
    why=['Airbnb 4.98 from 333 reviews; location and cleanliness 5.0', 'About £226 for two nights', 'Forest walks from the door',
         'A short drive, so more of New Year\'s Eve is yours'],
    draw=['A studio, not a statement', 'No fireplace, bath or hot tub', 'No TV'],
    platform='Airbnb', url=ab('24135490'), price=226,
    incl='Airbnb total for the stay including cleaning and service fees (shown as reduced from £249)',
    cancel='See listing', left=None, t=AB_T,
    ev='Listing page with the dates applied showed "£226 total, originally £249" and a Reserve button.',
    rev=(4.98, 5, 333, 'Airbnb'), bed='Double (one bed)', bath='1.5 bathrooms', tub=None, shower='Shower',
    heat='Heating', kitchen='Kitchen', size=None, parking='Free parking on site', privacy='Entire studio with private garden',
    well=dict(notes='No wellness facilities.'), cin='See listing', cout='See listing',
    imgs=abi('24135490', 'pictures/f98b6175-7d33-4687-8c3c-33348401851c.jpg pictures/e7cfbaba-9e6b-4249-89bf-dd9a6e943640.jpg pictures/b8c82d07-44a8-4d9b-bd43-510959700882.jpg pictures/31e0721a-06b8-4601-bedd-fd8a3abf0c13.jpg pictures/8e2bb78a-14ce-46a7-8082-f5945c75cd3c.jpg', 'Host photo via Airbnb'),
    near=[('Pooh Sticks Bridge, Ashdown Forest', 'Pooh Bridge, Hartfield', 'nature', 'Heath and woodland walks. Always open.'),
          ('Sheffield Park', 'Sheffield Park and Garden', 'garden', 'Lakeside landscape garden. Winter hours need checking.'),
          ('Lewes', 'Lewes Castle', 'town', 'Castle, twittens and independent shops.'),
          ('Bluebell Railway', 'Sheffield Park railway station', 'attraction', 'Steam railway. Check the timetable.')],
    rest=[('The Griffin Inn, Fletching', 'The Griffin Inn, Fletching', 'Old village inn with fires and a serious kitchen.'),
          ('The Hatch Inn, Colemans Hatch', 'The Hatch Inn, Colemans Hatch', 'Low-beamed forest pub.')],
    nye='Pub supper by a fire in Fletching, then back for a quiet midnight.',
    fw=('unverified', 'No confirmed public display nearby. ' + ENG_FW),
    sc=dict(quality=7, romance=7, wellness=3, area=8, nye=6.5))

add('uk-south', id='cottage-with-a-view-brabourne', name='Cottage with a View', unit='Whole cottage',
    country='GB', region='Kent Downs', locality='Brabourne, near Ashford', lat=51.13667, lng=1.00519,
    type='Country cottage', cat='countryside-cottages',
    tags=['valley view', 'private garden', 'full kitchen', 'North Downs'],
    distinctive='A private cottage with a fenced garden and a long view down a Kent Downs valley, for £214.',
    summary='A small cottage beneath the North Downs with valley and garden views, a full kitchen, private fenced garden and L\'Occitane toiletries. Straight 5.0 ratings for cleanliness, accuracy and location.',
    why=['Airbnb 4.98 from 256 reviews', 'A whole private cottage for about £107 a night', 'Around 1 h 30 from Islington',
         'Good walking on the Wye Downs'],
    draw=['Listed with two beds; confirm the bed set-up', 'No fireplace, bath or hot tub', 'Modest, homely interiors'],
    platform='Airbnb', url=ab('43650197'), price=214,
    incl='Airbnb total for the stay including cleaning and service fees', cancel='See listing', left=None, t=AB_T,
    ev='Listing page with the dates applied showed "£214 total" and a Reserve button.',
    rev=(4.98, 5, 256, 'Airbnb'), bed='Two beds listed (sizes not stated)', bath='Private bathroom', tub=None,
    shower='Shower', heat='Heating', kitchen='Full kitchen', size=None, parking='Free parking on site',
    privacy='Entire cottage with private fenced garden', well=dict(notes='No wellness facilities.'),
    cin='See listing', cout='See listing',
    imgs=abi('43650197', 'pictures/67e35384-e70c-4323-a73d-189802dd504b.jpg pictures/hosting/Hosting-43650197/original/6e4f5575-6e6c-4de8-825d-df07da4ac83a.jpeg pictures/hosting/Hosting-43650197/original/a4767a94-bb1e-45ca-9b01-b81e64f80f9b.jpeg pictures/hosting/Hosting-43650197/original/8f352600-1c8e-49a9-a060-027265d5aade.jpeg pictures/hosting/Hosting-43650197/original/d95bd4f1-f1cb-4f46-baf5-06b7a33589de.jpeg', 'Host photo via Airbnb'),
    near=[('Wye and the Devil\'s Kneading Trough', 'Wye, Kent', 'viewpoint', 'Chalk downland with views to the Channel.'),
          ('Hythe', 'Hythe, Kent', 'coast', 'Seafront promenade and the Royal Military Canal.'),
          ('Canterbury', 'Canterbury Cathedral', 'town', 'Cathedral city.'),
          ('Folkestone Harbour Arm', 'Folkestone Harbour Arm', 'coast', 'Food stalls and sea air. Winter opening varies.')],
    rest=[('The Five Bells Inn, East Brabourne', 'Five Bells Inn, East Brabourne', 'Wood-fired cooking in the village.')],
    nye='Walk to the village pub, then home to your own sitting room.',
    fw=('unverified', 'No confirmed public display nearby. ' + ENG_FW),
    sc=dict(quality=7, romance=7.5, wellness=3, area=7.5, nye=6.5))

add('uk-south', id='cottage-lodge-brockenhurst', name='Cottage Lodge Hotel', unit='Superior Double Room with balcony',
    country='GB', region='New Forest, Hampshire', locality='Brockenhurst', lat=50.81848, lng=-1.57673,
    type='Small country hotel', cat='mountain-forest-chalets',
    tags=['New Forest', '17th century', 'balcony', 'breakfast included', 'ponies'],
    distinctive='A 17th-century forester\'s cottage turned sixteen-room eco hotel in the heart of the New Forest.',
    summary='A family-run hotel in a 17th-century building in Brockenhurst, where ponies wander past the door. Tea, coffee and cake on arrival, breakfast included, and forest walks straight from the village.',
    why=['Forest setting with restaurants in walking distance', 'Booking.com 9.1 from 502 reviews',
         'Breakfast included', 'Balcony room available'],
    draw=['Hotel room, not a private retreat', 'Non-refundable', 'Rooms are compact (about 20 m²)', 'No spa'],
    platform='Booking.com', url=bk('gb/cottage-lodge'), price=316,
    incl='Taxes and charges; breakfast included. A Deluxe Double or Twin was £297.', cancel='Non-refundable',
    left=1, t=BK_T, ev='Booking.com rooms table listed "Superior Double Room" at £316 and "Deluxe Double or Twin" at £297, one of each left.',
    rev=(9.1, 10, 502, 'Booking.com'), bed='Large double (king)', bath='Ensuite bathroom', tub=None,
    shower='Bath or shower depending on room', heat='Central heating', kitchen='None', size=20, parking='Free parking',
    privacy='Hotel room', well=dict(notes='No spa facilities.'), cin='15:00-20:00', cout='11:00',
    imgs=bki('gb/cottage-lodge', '225058330.jpg~57da13d691c9eaddfb2b39316e68cef0c2540c7584db4ec784abf0eb699afb55 650098328.jpg~e64dfee84b0c4c6d04fae9f27189fb61de745cf7a5e16a1bf06eb7f768db7cbd 507363104.jpg~1228dfbc341f43cc79a65611e6dd38bf5862642ebd9baf889c00e0245582c023 172343474.jpg~adc5b9733d9f56b3ccb2181747ca595f6ee91ff2d0924a65772884778c67a8ba 225058464.jpg~22a8e59c7d79aa6b0d76cfcd57b1efed2f0c724cb29c706264dcee3d921c22f7', 'Cottage Lodge Hotel via Booking.com'),
    near=[('Lymington', 'Lymington Quay', 'coast', 'Georgian harbour town with a cobbled quay.'),
          ('Beaulieu', 'Beaulieu, Hampshire', 'village', 'Riverside village and abbey ruins.'),
          ('Rhinefield Ornamental Drive', 'Rhinefield Ornamental Drive', 'nature', 'Giant redwoods and tall trees walk.'),
          ('Lyndhurst', 'Lyndhurst, Hampshire', 'village', 'The forest\'s small capital.')],
    rest=[('Cottage Lodge restaurant', None, 'On site (listed as a hotel facility).'),
          ('The Pig, Brockenhurst', 'The Pig, Brockenhurst', 'Kitchen-garden restaurant. Book far ahead.')],
    nye='Dinner in the village and a forest walk at first light on New Year\'s Day.',
    fw=('unverified', 'No confirmed public display nearby. Fireworks are discouraged in the National Park because of livestock.'),
    sc=dict(quality=7.5, romance=7, wellness=3, area=8.5, nye=7))

add('uk-south', id='hermitage-sapperton', name='The Hermitage', unit='Whole one-bedroom house',
    country='GB', region='Cotswolds, Gloucestershire', locality='Sapperton, near Cirencester', lat=51.72297, lng=-2.11299,
    type='Cotswold cottage', cat='countryside-cottages',
    tags=['Cotswold village', 'whole house', 'full kitchen', 'two pubs nearby'],
    distinctive='A private one-bedroom house in Sapperton, an Arts and Crafts village above the Golden Valley.',
    summary='A whole house for two in one of the quieter, wooded corners of the Cotswolds, with a full kitchen, dishwasher, underfloor-style radiant heating and a private patio. Every category rated 5.0.',
    why=['Entire private house in a real Cotswold village', 'Airbnb 5.0 across all six categories',
         'Two well-known pubs within a short walk or drive', 'Cirencester ten minutes away'],
    draw=['Only 16 reviews so far', 'No fireplace or bath listed', 'About 2 h 30 from Islington'],
    platform='Airbnb', url=ab('1684237926082831345'), price=360,
    incl='Airbnb total for the stay including cleaning and service fees', cancel='See listing', left=None, t=AB_T,
    ev='Listing page with the dates applied showed "£360 total" and a Reserve button.',
    rev=(5.0, 5, 16, 'Airbnb'), bed='One bed (size not stated)', bath='Private bathroom', tub=None, shower='Shower',
    heat='Radiant heating', kitchen='Full kitchen with dishwasher', size=None, parking='Free parking on site',
    privacy='Entire house with private patio', well=dict(notes='No wellness facilities.'),
    cin='See listing', cout='See listing',
    imgs=abi('1684237926082831345', 'pictures/hosting/Hosting-1684237926082831345/original/fdf69f53-6f80-4797-a051-3b81ca77bca4.jpeg pictures/hosting/Hosting-1684237926082831345/original/d4e10871-ad93-434a-9818-668bafeccfcb.jpeg pictures/hosting/Hosting-1684237926082831345/original/cad86978-3910-4304-9edb-9820e41cc3e1.jpeg pictures/hosting/Hosting-1684237926082831345/original/4f4f7fdc-aaea-42ad-be06-dd3863d767e7.jpeg pictures/hosting/Hosting-1684237926082831345/original/52a1e124-3b5b-44be-8a3a-870d402a7551.jpeg', 'Host photo via Airbnb'),
    near=[('Cirencester', 'Cirencester', 'town', 'Roman town with a big market place and church.'),
          ('Bibury', 'Arlington Row, Bibury', 'village', 'Arlington Row and the trout stream.'),
          ('Painswick', 'Painswick', 'village', 'Hilltop wool town with a yew-filled churchyard.'),
          ('Westonbirt Arboretum', 'Westonbirt Arboretum', 'nature', 'National arboretum. Winter light trail dates need checking.')],
    rest=[('The Bell at Sapperton', 'The Bell at Sapperton', 'Village dining pub.'),
          ('The Daneway Inn', 'Daneway Inn, Sapperton', 'Canal-side pub in the valley below.')],
    nye='Walk to the pub, then home through a dark, quiet village.',
    fw=('unverified', 'No confirmed public display nearby. ' + ENG_FW),
    sc=dict(quality=8, romance=8, wellness=3, area=9, nye=7))

add('uk-south', id='barcombe-mills-retreat', name='Country Garden Retreat', unit='Two-bedroom riverside cottage',
    country='GB', region='East Sussex', locality='Barcombe Mills, near Lewes', lat=50.92383, lng=0.01927,
    type='Riverside cottage', cat='lakeside-waterfront',
    tags=['river Ouse', 'private garden', 'whole cottage', 'near Lewes', 'South Downs'],
    distinctive='A cottage in a country garden beside the weirs and millpools of the Sussex Ouse.',
    summary='A two-bedroom cottage with its own fenced garden at Barcombe Mills, a web of millstreams and footbridges on the Ouse north of Lewes. Central heating, full kitchen and dishwasher, and perfect 5.0 scores in every category.',
    why=['Airbnb 4.99 from 126 reviews; every category 5.0', 'Riverside walks from the door', 'Lewes ten minutes away',
         'Whole cottage with private garden'],
    draw=['At £428 it is near the top of the UK budget', 'No fireplace, bath or hot tub listed',
          'More space than two people need'],
    platform='Airbnb', url=ab('51761536'), price=428,
    incl='Airbnb total for the stay including cleaning and service fees', cancel='See listing', left=None, t=AB_T,
    ev='Listing page with the dates applied showed "£428 total" and a Reserve button.',
    rev=(4.99, 5, 126, 'Airbnb'), bed='Two bedrooms, two beds (sizes not stated)', bath='Private bathroom', tub=None,
    shower='Shower', heat='Central heating', kitchen='Full kitchen with dishwasher', size=None, parking='Free parking on site',
    privacy='Entire cottage with private fenced garden', well=dict(notes='No wellness facilities.'),
    cin='See listing', cout='See listing',
    imgs=abi('51761536', 'pictures/hosting/Hosting-U3RheVN1cHBseUxpc3Rpbmc6NTE3NjE1MzY%3D/original/6a127d9c-4a11-4c48-ae75-d97a64670705.jpeg pictures/hosting/Hosting-U3RheVN1cHBseUxpc3Rpbmc6NTE3NjE1MzY%3D/original/8e5acb90-eaa8-46ac-8176-18f2886a9696.jpeg pictures/hosting/Hosting-U3RheVN1cHBseUxpc3Rpbmc6NTE3NjE1MzY%3D/original/de4b1780-9d8d-4158-a616-94a7096ffe3f.jpeg pictures/hosting/Hosting-U3RheVN1cHBseUxpc3Rpbmc6NTE3NjE1MzY%3D/original/8d146a19-cf04-4b9c-9a21-0686714f5e4b.jpeg pictures/hosting/Hosting-U3RheVN1cHBseUxpc3Rpbmc6NTE3NjE1MzY%3D/original/7187841d-313e-4811-a751-16feaddda893.jpeg', 'Host photo via Airbnb'),
    near=[('Lewes', 'Lewes Castle', 'town', 'Castle, bookshops and Harvey\'s brewery.'),
          ('Ditchling Beacon', 'Ditchling Beacon', 'viewpoint', 'South Downs ridge with a view to the sea.'),
          ('Sheffield Park', 'Sheffield Park and Garden', 'garden', 'Lakeside landscape garden.'),
          ('Brighton seafront', 'Brighton Palace Pier', 'coast', 'For a bracing New Year\'s Day walk.')],
    rest=[('The Anchor Inn, Barcombe', 'The Anchor Inn, Barcombe', 'Riverside pub a walk along the Ouse.')],
    nye='A riverside walk to the pub and a private midnight in the garden.',
    fw=('unverified', 'No confirmed public display nearby. ' + ENG_FW),
    sc=dict(quality=8, romance=8, wellness=3, area=8.5, nye=7))

# ───────────────────────────── WALES AND THE WEST ─────────────────────────────
add('uk-wales-west', id='parva-farmhouse-tintern', name='Parva Farmhouse', unit='Deluxe King Room with River View',
    country='GB', region='Wye Valley, Monmouthshire', locality='Tintern', lat=51.70397, lng=-2.67989,
    type='Riverside guesthouse', cat='lakeside-waterfront',
    tags=['River Wye', 'river view', '17th century', 'honesty bar', 'breakfast included', 'free cancellation'],
    distinctive='A 17th-century farmhouse yards from the River Wye, under a mile from Tintern Abbey.',
    summary='A stone guesthouse on the bank of the Wye with river-view rooms, an inglenook dining room and an honesty bar in the lounge. Breakfast is included, and the Wye Valley Walk passes the door.',
    why=['River views in one of Britain\'s loveliest valleys', 'Free cancellation until 30 Dec and pay at the property',
         'Booking.com 9.2 from 576 reviews', 'Tintern Abbey and woodland walks on foot'],
    draw=['Guesthouse room, not a private hideaway', 'Tintern Abbey itself is closed on 1 Jan (Cadw sites usually are)',
          'No spa; room fire not stated', 'About three hours from Islington'],
    platform='Booking.com', url=bk('gb/parva-riverside-guesthouse'), price=334,
    incl='Taxes and charges; breakfast included', cancel='Free cancellation before 30 Dec 2026; pay at the property',
    left=1, t=BK_T, ev='Booking.com rooms table listed river-view Deluxe King and Deluxe Double rooms at £334, one of each left.',
    rev=(9.2, 10, 576, 'Booking.com'), bed='Large double (king)', bath='Private bathroom', tub=None, shower='Not stated',
    heat='Central heating', kitchen='Coffee machine only', size=None, parking='Free parking', privacy='Room in a small guesthouse',
    well=dict(fireplace='Inglenook in the dining room (shared)', notes='No spa facilities.'), cin='15:00-22:00', cout='11:00',
    imgs=bki('gb/parva-riverside-guesthouse', '286826608.jpg~d1020d82a13248330ca26ebd1cd6c9968a5fe851932c33e105c85e0a9156f21d 339815663.jpg~8e51d398ccd7c46313ace17e3600602445520efbb1d013c595706ae5be5534d1 339816710.jpg~ad1983e5692a6f326b6cf95a4e9cb1cc157a357bbe104c36ce41961f9d121fce 339821976.jpg~e869d7bdc39be2affb735f31042fc9dde8c06f22eb241073f242bd86d949be95 339821296.jpg~e8abf70a6fbc01e1bf4953bf36f31ad849ca13de3fffe89fac1fcc3a4a2b7c16', 'Parva Farmhouse via Booking.com'),
    near=[('Tintern Abbey', 'Tintern Abbey', 'historic', 'Roofless Cistercian abbey. Expect it closed on 1 Jan; the riverside view is free.'),
          ('Symonds Yat Rock', 'Symonds Yat Rock', 'viewpoint', 'The classic view over a loop of the Wye.'),
          ('Chepstow Castle', 'Chepstow Castle', 'historic', 'Cliff-top Norman castle. Check Cadw winter hours.'),
          ('Monmouth', 'Monnow Bridge, Monmouth', 'town', 'Market town with a fortified medieval bridge.')],
    rest=[('The Anchor Inn, Tintern', 'The Anchor Inn, Tintern', 'Pub beside the abbey.'),
          ('The Whitebrook', 'The Whitebrook, Whitebrook', 'Michelin-starred restaurant up the valley. Book far ahead.')],
    nye='Dinner in the valley and a glass on the riverbank at midnight. No public display was confirmed in Tintern.',
    fw=('unverified', 'No confirmed public display nearby. ' + ENG_FW),
    sc=dict(quality=7.5, romance=8, wellness=3, area=9, nye=7))

add('uk-wales-west', id='mill-at-glynhir', name='The Mill at Glynhir', unit='Double Room with Terrace',
    country='GB', region='Carmarthenshire, edge of Bannau Brycheiniog', locality='Llandybie, near Llandeilo', lat=51.82379, lng=-3.97036,
    type='Converted mill B&B', cat='hidden-gems',
    tags=['converted mill', 'private terrace', 'garden view', 'breakfast included', 'free cancellation'],
    distinctive='A converted water mill above the Loughor gorge scoring 9.8 from 227 guests.',
    summary='A small guesthouse in a converted mill on the western edge of the Brecon Beacons, with terrace, balcony and patio rooms looking over the garden. Breakfast is included and Carreg Cennen Castle is ten minutes away.',
    why=['Booking.com 9.8 from 227 reviews', 'Room with its own terrace for £261', 'Free cancellation until 30 Dec',
         'Dark skies and castle country'],
    draw=['Roughly 4 h 30 of driving each way', 'Check-in closes at 18:00, so leave London early',
          'B&B room; no kitchen, fire or spa', 'Few places to eat nearby on New Year\'s Day'],
    platform='Booking.com', url=bk('gb/the-mill-at-glynhir-ammanford'), price=261,
    incl='Taxes and charges; breakfast included. A Double or Twin was £243 and a balcony room £261.',
    cancel='Free cancellation before 30 Dec 2026', left=1, t=BK_T,
    ev='Booking.com rooms table listed three room types for the dates, each with one left; "Double Room with Terrace" at £261.',
    rev=(9.8, 10, 227, 'Booking.com'), bed='Large double (king)', bath='Private bathroom', tub=None, shower='Not stated',
    heat='Heating and air conditioning', kitchen='Tea and coffee only', size=20, parking='Free private parking',
    privacy='Room with private terrace', well=dict(notes='No spa facilities.'), cin='15:30-18:00', cout='10:30',
    imgs=bki('gb/the-mill-at-glynhir-ammanford', '686303442.jpg~65d41f90c912de9e8ae0f177b23f46306fd33159eec243635ef01350b5695c5a 416115062.jpg~d4a5975892c078d3d2e359c552340b2e3c88e4ec49293e7467d51e8dbc19c545 416117763.jpg~7f0742d0aec9a0c3ec99f414512489ef763baff6f8f3bd67b270dfdfeb061d28 399385053.jpg~b7615196b00ec0552d09b77e75c70c4a8fd63f97578a4d49a4520daef41b6fee 399384996.jpg~884f2f1641c2377efb5ecdc64e4741dea13bbf1bc9c62cdf9a5268d6e41613c1', 'The Mill at Glynhir via Booking.com'),
    near=[('Carreg Cennen Castle', 'Carreg Cennen Castle', 'historic', 'Crag-top ruin with enormous views. Check winter opening.'),
          ('Llandeilo', 'Llandeilo', 'town', 'Colourful hill town with delis and galleries.'),
          ('Dinefwr Park', 'Dinefwr Park', 'nature', 'Deer park and castle above the Tywi.'),
          ('National Botanic Garden of Wales', 'National Botanic Garden of Wales', 'garden', 'The great glasshouse. Check holiday hours.')],
    rest=[('Y Polyn', 'Y Polyn, Capel Dewi', 'Much-admired country restaurant.'),
          ('The Cawdor, Llandeilo', 'The Cawdor, Llandeilo', 'Hotel dining room on the main street.')],
    nye='A quiet Welsh New Year: dinner in Llandeilo and stars from your terrace.',
    fw=('unverified', 'No confirmed public display nearby. ' + ENG_FW),
    sc=dict(quality=8, romance=7.5, wellness=3, area=8, nye=6))

add('uk-wales-west', id='maes-y-neuadd', name='Maes y Neuadd', unit='King Room with Mountain View',
    country='GB', region='Eryri (Snowdonia), Gwynedd', locality='Talsarnau, near Harlech', lat=52.89004, lng=-4.05709,
    type='Historic manor house', cat='chateaux-castles',
    tags=['14th-century manor', 'mountain view', 'restaurant and bar', 'Snowdonia', 'worth the drive'],
    distinctive='A granite manor house on a wooded hillside above Cardigan Bay, with Snowdonia behind it.',
    summary='A recently renovated country house, parts of it medieval, in its own grounds between Harlech and Portmeirion. King rooms look to the mountains, and there is a restaurant and bar in the house.',
    why=['The most dramatic landscape of any UK option', 'A manor house for £333', 'Restaurant and bar on site',
         'Harlech Castle and Portmeirion within fifteen minutes'],
    draw=['Nearly five hours of driving each way, which eats into a two-night trip', 'Non-refundable',
          'Breakfast not shown as included', 'Mountain roads can be icy; winter opening of attractions is limited'],
    platform='Booking.com', url=bk('gb/maes-y-neuadd-talsarnau'), price=333,
    incl='Taxes and charges. Breakfast not shown as included. A Superior King with bath was £354; an Economy Double £240.',
    cancel='Non-refundable', left=1, t=BK_T,
    ev='Booking.com rooms table listed eight room types for the dates; "King Room with Mountain View" at £333 with one left.',
    rev=(9.3, 10, 263, 'Booking.com'), bed='Extra-large double (super king)', bath='Private bathroom', tub=None,
    shower='Not stated', heat='Central heating', kitchen='Tea and coffee only', size=None, parking='Free parking',
    privacy='Hotel room in a country house',
    well=dict(notes='No spa facilities listed.'), cin='16:00-22:00', cout='10:00',
    imgs=bki('gb/maes-y-neuadd-talsarnau', '608584658.jpg~62e683329c232536c1d62026fa7a812ea495e142757cc4a25d09441461013251 588815870.jpg~9173c6498e30c93376f86c9e5513a4fd587ffc31d6ffb9a9463c497a56b28344 608584676.jpg~b1d96abc977599a5357dd4127849de396d99934ebda55be1d20027e303fa291f 778768052.jpg~344d93cbfcff03ee981ebed809c216a7be92375f6b3c6eebabe77844db932b73 778768046.jpg~8a392aac8a06b638abee61c25f12149059fe2bc27ece9d1ea88f2915c9e8486f', 'Maes y Neuadd via Booking.com'),
    near=[('Harlech Castle', 'Harlech Castle', 'historic', 'World Heritage castle. Expect it closed on 1 Jan.'),
          ('Portmeirion', 'Portmeirion', 'village', 'Italianate village on the estuary. Check winter opening.'),
          ('Porthmadog', 'Porthmadog', 'town', 'Harbour town and steam railways.'),
          ('Beddgelert', 'Beddgelert', 'village', 'Stone village under Snowdon; riverside walk.')],
    rest=[('Maes y Neuadd restaurant and bar', None, 'On site (listed as a facility). New Year\'s Eve arrangements not confirmed.')],
    nye='Dinner in the house and a walk out under a very dark sky.',
    fw=('unverified', 'No confirmed public display nearby. ' + ENG_FW),
    sc=dict(quality=8, romance=8.5, wellness=3, area=9.5, nye=7))

add('uk-wales-west', id='mill-house-maescar', name='The Mill House', unit='Whole three-bedroom farmhouse cottage',
    country='GB', region='Bannau Brycheiniog (Brecon Beacons), Powys', locality='Maescar, near Sennybridge', lat=51.98481, lng=-3.5901,
    type='Welsh farmhouse cottage', cat='mountain-forest-chalets',
    tags=['mountain view', 'river view', 'wood fire', 'bath', 'dark sky reserve', 'fire pit'],
    distinctive='A 200-year-old Welsh farmhouse in a remote hamlet inside an official dark-sky reserve.',
    summary='A traditional stone cottage on two floors in half an acre of grounds, with mountain and river views, an indoor fire, a bath and a fire pit. Walks start at the door and the local pub is a mile away on foot.',
    why=['Whole farmhouse with a fire, bath and big views', 'Proper remoteness and dark skies', 'Pub within a mile\'s walk',
         'Pen y Fan within reach for New Year\'s Day'],
    draw=['Over four hours of driving each way', 'Cleanliness rated 4.8, the lowest in this collection',
          'Three bedrooms is more house than you need', 'Host must accept the request; remote lanes in winter'],
    platform='Airbnb', url=ab('35783243'), price=377,
    incl='Airbnb total for the stay including cleaning and service fees', cancel='Partial refund if cancelled before check-in',
    left=None, t=AB_T, ev='Listing page with the dates applied showed "£377 total" and a Reserve button.',
    rev=(4.93, 5, 61, 'Airbnb'), bed='Three bedrooms (bed sizes not stated)', bath='One bathroom with bath', tub=True,
    shower='Not stated', heat='Central heating plus indoor fire', kitchen='Full kitchen', size=None, parking='Free parking on site',
    privacy='Entire cottage with private fenced garden',
    well=dict(fireplace='Indoor fireplace (private) and outdoor fire pit', notes='No hot tub.'),
    cin='Request to book', cout='See listing',
    imgs=abi('35783243', 'pictures/hosting/Hosting-35783243/original/8375f512-7701-4f46-bdd6-d303e5923e07.jpeg pictures/miso/Hosting-35783243/original/c35f7ef6-e5fb-4c7c-9635-eadc970e6a11.jpeg pictures/miso/Hosting-35783243/original/0d6bff91-c0e1-435c-88ec-2068d30bfb93.jpeg pictures/2aa74bb6-217e-4ed4-8546-0c18b9876c5f.jpg pictures/a38616c0-0d9a-46bb-bd90-44706a552fa5.jpg', 'Host photo via Airbnb'),
    near=[('Brecon', 'Brecon Cathedral', 'town', 'Market town with a cathedral and canal basin.'),
          ('Pen y Fan (Pont ar Daf)', 'Pont ar Daf car park', 'nature', 'The main path up the highest peak in southern Britain. Check conditions.'),
          ('Llandovery', 'Llandovery', 'town', 'Drovers\' town with cafés.'),
          ('Usk Reservoir', 'Usk Reservoir', 'nature', 'Quiet forest-ringed water with a level walk.')],
    rest=[('Village pub (per the listing)', None, 'About a mile on foot. Name and New Year hours not confirmed.')],
    nye='Fire lit, supper cooked, then outside to the fire pit under a properly dark sky.',
    fw=('unverified', 'No public display. Fireworks are inappropriate in a dark-sky reserve and farming country.'),
    sc=dict(quality=7.5, romance=8.5, wellness=5, area=8.5, nye=7.5))

# ───────────────────────────── BELGIUM ─────────────────────────────
add('belgium-lux', id='hoeve-chartreuse-bruges', name='Hoeve Chartreuse', unit='Double Room with Garden View',
    country='BE', region='West Flanders', locality='Sint-Michiels, Bruges', lat=51.16742, lng=3.20372,
    type='Farmhouse B&B', cat='village-retreats',
    tags=['Bruges', 'farmhouse', 'garden terrace', 'free parking', 'air conditioning'],
    distinctive='A restored farmstead on the green edge of Bruges, with free parking and the medieval centre ten minutes away.',
    summary='A quiet farmhouse B&B just outside the Bruges ring, with garden-view rooms, a terrace and an outdoor fireplace. It solves the usual Bruges problem: you park for free and still reach the Markt quickly.',
    why=['Bruges on New Year\'s Eve without city-centre parking', 'Booking.com 9.5 from 270 reviews',
         'Only about 1 h 20 from Calais', 'Bruges is outside any low-emission zone'],
    draw=['Breakfast is extra', 'Last room at this price; non-refundable', 'Not in the old town: a short drive, bus or taxi in',
          'No bath or spa'],
    platform='Booking.com', url=bk('be/hoeve-chartreuse'), price=336, incl='Taxes and charges. Breakfast not included.',
    cancel='Non-refundable (a free-cancellation rate was £372 until 29 Dec)', left=1, t=BK_T,
    ev='Booking.com rooms table listed "Double Room with Garden View" at £336 for the dates with "We have 1 left".',
    rev=(9.5, 10, 270, 'Booking.com'), bed='Large double (king)', bath='Private bathroom', tub=None, shower='Not stated',
    heat='Heating and air conditioning', kitchen='Coffee machine and minibar', size=25, parking='Free private parking on site',
    privacy='Room in a small B&B', well=dict(fireplace='Outdoor fireplace on the terrace (shared)', notes='No spa facilities.'),
    cin='16:00-22:00', cout='11:00',
    imgs=bki('be/hoeve-chartreuse', '311160571.jpg~fa22d93d216795e03ad7bce8bae5feb91c1bdbb45b62bc5be19fb0463c5c8985 286294239.jpg~f4a61d881deb8ad9840ce18e24509892fb0fcd7ea2d72287757f303dc89fbc9c 286294142.jpg~5a6cbd2e7cf35d4bc2646f723f4cd0fe4ebe1e7290b7a4898972b6c6183a63b8 286294073.jpg~123d9e3d412770735f19a5afcc161a7908b442f3b3e64850642eb91cd9ee6578 325546468.jpg~96741f1cd013ba91efb7436c251eea6261045298b0261dd8a8ff99d996b226fa', 'Hoeve Chartreuse via Booking.com'),
    near=[('Bruges Markt and Belfry', 'Markt, Brugge', 'town', 'Canals, the Belfry and the winter market. Check market dates.'),
          ('Damme', 'Damme, Belgium', 'village', 'Tiny canal town of bookshops and restaurants.'),
          ('De Haan beach', 'De Haan aan Zee', 'coast', 'Belle Époque resort and wide North Sea beach.'),
          ('Ghent', 'Gravensteen, Gent', 'town', 'Castle, quays and a livelier city. Register the car for the low-emission zone first.')],
    rest=[('Bruges old town restaurants', None, 'Many run fixed New Year\'s Eve menus. Reserve before you travel.')],
    nye='Bruges at midnight is the reason to come: canals, bells and people in the squares. Whether the city stages fireworks this year was not confirmed.',
    fw=('unverified', 'A city fireworks display for 31 Dec 2026 was not confirmed. ' + BE_FW),
    sc=dict(quality=8, romance=8.5, wellness=3, area=9.5, nye=9))

add('belgium-lux', id='passe-partout-oedelem', name='Passe-Partout', unit='Deluxe Family Room with kitchen and terrace',
    country='BE', region='West Flanders', locality='Oedelem, near Bruges', lat=51.18011, lng=3.30057,
    type='Countryside B&B suite', cat='countryside-cottages',
    tags=['near Bruges', 'private kitchen', 'terrace', 'garden', 'free parking'],
    distinctive='A self-contained garden suite with its own kitchen and patio in the polders east of Bruges.',
    summary='A large room with private kitchen, bathroom, terrace and garden view at a small rural B&B seven kilometres from Bruges. Outdoor fireplace and bar in the garden.',
    why=['Space and a kitchen, so you can eat in', 'Booking.com 9.5', 'Bruges and Damme within fifteen minutes', 'Free parking'],
    draw=['Only 47 reviews', 'Breakfast not included', 'Two large double beds in a family room, so less intimate',
          'You must drive into Bruges'],
    platform='Booking.com', url=bk('be/passe-partout'), price=316, incl='Taxes and charges. Breakfast not included.',
    cancel='Partially refundable', left=None, t=BK_T,
    ev='Booking.com rooms table listed "Deluxe Family Room" at £316 for the dates.',
    rev=(9.5, 10, 47, 'Booking.com'), bed='Two large doubles', bath='Private bathroom', tub=None, shower='Not stated',
    heat='Heating', kitchen='Private kitchen', size=36, parking='Free parking', privacy='Self-contained room with private patio',
    well=dict(fireplace='Outdoor fireplace (shared)', notes='No spa facilities.'), cin='16:00-20:00', cout='11:00',
    imgs=bki('be/passe-partout', '205632642.jpg~578388eb275a108b87e7c85f5a89d16940fda30d2045470af87cb276827eeb3a 95195041.jpg~5e79c6d89fed2f9b42a2ef15a5d45026a30f25200c755c8e9eba60d10316c966 95195202.jpg~e788a7131d75d603c9f54f0e2420a8c41c043bb2ffa3214dad94f94ed86e7416 304317145.jpg~63ac0d8f971fedd40cf932c31d64341036b1d62d23ae846fae1c38aa5d70876c 68477521.jpg~9eae960daacbf790b92a4ca9f0b1ea11dad32cca1d9d8029c8341a626fb24b60', 'Passe-Partout via Booking.com'),
    near=[('Bruges Markt and Belfry', 'Markt, Brugge', 'town', 'The medieval centre.'),
          ('Damme', 'Damme, Belgium', 'village', 'Canal-side village.'),
          ('Sluis', 'Sluis, Netherlands', 'town', 'Dutch border town known for its restaurants.'),
          ('Ghent', 'Gravensteen, Gent', 'town', 'Register the car for the low-emission zone first.')],
    rest=[('Bruges old town restaurants', None, 'Reserve a New Year\'s Eve table before you travel.')],
    nye='Cook in or drive to Bruges; return to a quiet garden for midnight.',
    fw=('unverified', 'No confirmed display. ' + BE_FW),
    sc=dict(quality=7.5, romance=7, wellness=3, area=9, nye=8))

add('belgium-lux', id='a-coque-line', name='A Coque\'Line', unit='Standard King Room',
    country='BE', region='Pays des Collines, Hainaut', locality='Frasnes-lez-Anvaing', lat=50.63712, lng=3.61734,
    type='Historic farmhouse B&B', cat='hidden-gems',
    tags=['rolling hills', 'historic building', 'breakfast included', 'bar', 'countryside'],
    distinctive='A historic farmhouse in Wallonia\'s hill country scoring 9.7, the best-reviewed Belgian stay found.',
    summary='A beautifully kept B&B in a historic building in the Pays des Collines, the rolling "hill country" between Tournai and Oudenaarde. Garden views, parquet floors, walk-in showers, a small bar and an exceptional breakfast included.',
    why=['Booking.com 9.7 from 171 reviews', 'Real countryside quiet under two hours from Calais',
         'Breakfast included', 'Tournai\'s cathedral and belfry twenty-five minutes away'],
    draw=['Check-in closes at 19:00', 'Rural: you will drive to dinner', 'No bath or spa',
          'Parking is not listed as a facility, though guests mention plenty of it'],
    platform='Booking.com', url=bk('be/a-coque-39-line'), price=310, incl='Taxes and charges; breakfast included',
    cancel='Non-refundable (a refundable rate was £322 until 29 Dec)', left=None, t=BK_T,
    ev='Booking.com rooms table listed "Standard King Room" at £310 and "Superior King Room" at £326 for the dates.',
    rev=(9.7, 10, 171, 'Booking.com'), bed='Large double (king)', bath='Private bathroom', tub=False,
    shower='Walk-in shower', heat='Heating and air conditioning', kitchen='None', size=27,
    parking='Not listed by Booking.com; a guest review mentions plenty of parking. Confirm with the host.',
    privacy='Room in a small B&B', well=dict(notes='No spa facilities.'), cin='16:30-19:00', cout='11:00',
    imgs=bki('be/a-coque-39-line', '935633503.jpg~4c98f20b4d382d88a4d851d55ee7b5b2446bff8ff22d1ffd313f6bc3cc55ab5f 408560235.jpg~7b766682e9869bd147c74326c162726eaacbdcb4695de2eff6ba7365a9de31a6 379094201.jpg~1771bd01d90264c9373e86fe8f3e2fd4817e5ff22a519b58c72f392ba7b7d090 408560883.jpg~986065c92f5e223c87840ea70700de00f89aa9c3e20e85854c9ff082b536ea62 727200578.jpg~3cdcc08a360a2396fbfa97f70195cf7955fe5b9ce7971ff6aa32d4a970de8549', 'A Coque\'Line via Booking.com'),
    near=[('Tournai', 'Cathédrale Notre-Dame de Tournai', 'town', 'Five-towered cathedral and the oldest belfry in Belgium.'),
          ('Oudenaarde', 'Markt, Oudenaarde', 'town', 'Flamboyant Gothic town hall and brown cafés.'),
          ('Ellezelles', 'Ellezelles', 'village', 'Folklore village of the hill country.'),
          ('Ronse', 'Ronse', 'town', 'Art Deco town under the Flemish Ardennes.')],
    rest=[('Tournai Grand-Place restaurants', None, 'Reserve a New Year\'s Eve table before you travel.')],
    nye='Dinner in Tournai, then back to a silent farmhouse.',
    fw=('unverified', 'No confirmed display. ' + BE_FW),
    sc=dict(quality=8.5, romance=8, wellness=3, area=7.5, nye=6.5))

add('belgium-lux', id='martinushoeve-oudenaarde', name='B&B Martinushoeve', unit='Double Room with Private Bathroom',
    country='BE', region='Flemish Ardennes, East Flanders', locality='Melden, Oudenaarde', lat=50.81575, lng=3.56414,
    type='Historic farmstead B&B', cat='countryside-cottages',
    tags=['Flemish Ardennes', 'historic farm', 'garden', 'bar', 'free cancellation'],
    distinctive='A historic square farm at the foot of the Koppenberg, in the cobbled hills of the Tour of Flanders.',
    summary='A B&B in a historic farmstead in the Scheldt valley below the Flemish Ardennes, with garden and river views, a bar and a terrace. Free cancellation until 30 Dec.',
    why=['Booking.com 9.5', 'Free cancellation until 30 Dec', 'Free parking', 'Oudenaarde ten minutes away'],
    draw=['Breakfast not included', 'Check-in from 17:00', 'Only 72 reviews', 'No bath, fire or spa'],
    platform='Booking.com', url=bk('be/b-b-martinushoeve'), price=283, incl='Taxes and charges. Breakfast not included.',
    cancel='Free cancellation before 30 Dec 2026', left=1, t=BK_T,
    ev='Booking.com rooms table listed "Double Room with Private Bathroom" at £283 with "We have 1 left".',
    rev=(9.5, 10, 72, 'Booking.com'), bed='Large double (king)', bath='Private bathroom', tub=None, shower='Not stated',
    heat='Heating', kitchen='None', size=25, parking='Free parking', privacy='Room in a small B&B',
    well=dict(notes='No spa facilities.'), cin='17:00-22:00', cout='11:00',
    imgs=bki('be/b-b-martinushoeve', '415738094.jpg~d4331642cd970c4fa72aa0efde5692b23bcf45787cdc3c46df203bd4b3da0aaa 480005862.jpg~04493fb5b3684bb2523dfe4ac8afba5cb526251ff1166af6243978e3cac7027f 480005859.jpg~31761264d8507b7e5155810089cde95a1cb9e071ea6e4658fd6b97dfec622d8f 480005778.jpg~3c1f72bbeba3d2965d973f25de6bd598d2db7f4b65ab454b9c93f2829a7e5af7 454682646.jpg~e0b84751d987dddcd85e996457441c1a5880a30f14b5875ed7d717760c16d845', 'B&B Martinushoeve via Booking.com'),
    near=[('Oudenaarde', 'Markt, Oudenaarde', 'town', 'Town hall, tapestry museum and cafés.'),
          ('Oude Kwaremont', 'Oude Kwaremont', 'viewpoint', 'The famous cobbled climb and its village.'),
          ('Ghent', 'Gravensteen, Gent', 'town', 'Register the car for the low-emission zone first.'),
          ('Tournai', 'Cathédrale Notre-Dame de Tournai', 'town', 'Cathedral city across the language border.')],
    rest=[('Oudenaarde Markt brasseries', None, 'Reserve a New Year\'s Eve table before you travel.')],
    nye='A quiet farmhouse New Year, with Oudenaarde\'s square for dinner.',
    fw=('unverified', 'No confirmed display. ' + BE_FW),
    sc=dict(quality=7.5, romance=7.5, wellness=3, area=7.5, nye=6.5))

add('belgium-lux', id='de-stuifduinen-wetteren', name='B&B De Stuifduinen', unit='Deluxe Double Room with Bath',
    country='BE', region='East Flanders', locality='Wetteren, near Ghent', lat=51.00873, lng=3.91074,
    type='Garden suite B&B', cat='spa-wellness',
    tags=['bathtub', 'kitchenette', 'balcony', 'near Ghent', 'air conditioning'],
    distinctive='A balcony room with its own bath and kitchenette, twenty minutes from the centre of Ghent.',
    summary='A modern B&B room with a bath, private kitchenette, balcony and garden view in a quiet town on the Scheldt. The practical way to do Ghent on New Year\'s Eve: stay outside the low-emission zone and go in for the evening.',
    why=['A bath of your own', 'Kitchenette and balcony', 'Booking.com 9.5', 'Ghent within twenty minutes'],
    draw=['Only 51 reviews', 'Non-refundable', 'Suburban setting, not countryside', 'Breakfast £25 extra for two nights',
          'Check-in from 17:00'],
    platform='Booking.com', url=bk('be/b-amp-b-de-stuifduinen'), price=276,
    incl='Taxes and charges. Breakfast not included (£301 with breakfast).', cancel='Non-refundable', left=None, t=BK_T,
    ev='Booking.com rooms table listed "Deluxe Double Room with Bath" at £276 (or £301 with breakfast).',
    rev=(9.5, 10, 51, 'Booking.com'), bed='Large double (king)', bath='Private bathroom with bath', tub=True,
    shower='Not stated', heat='Heating and air conditioning', kitchen='Private kitchenette', size=20,
    parking='Free private parking on site', privacy='Self-contained room with balcony',
    well=dict(notes='In-room bath. No hot tub or sauna.'), cin='17:00-22:00', cout='10:00',
    imgs=bki('be/b-amp-b-de-stuifduinen', '363114352.jpg~bbf96f4b79067b60e24e54c06435f8e0e2550627b3e069a3ef212fa370bcd397 379353759.jpg~b6509d84a5b7c3cb199b71d1cbf44d864f723e2c350ea0e23a40d576dd909dbc 379353758.jpg~390db01e646c1f74da6e6663cb7504dcee7112e4d137c1e21e296283c7922803 397866075.jpg~b033de76a6351dc861940f1ee3e7d6f92e072bfbba062d6e1c537560002d8e14 925795930.jpg~0e20d83a48742b25a8296225c94e33e7026fe123b462f3d327d64d3a3a5c3f0e', 'B&B De Stuifduinen via Booking.com'),
    near=[('Ghent', 'Gravensteen, Gent', 'town', 'Quays, castle and winter festival. Register the car for the low-emission zone or park outside it.'),
          ('Laarne Castle', 'Kasteel van Laarne', 'historic', 'Moated castle. Check winter opening.'),
          ('Dendermonde', 'Grote Markt, Dendermonde', 'town', 'Small Scheldt town with a belfry.'),
          ('Aalst', 'Grote Markt, Aalst', 'town', 'Market square and belfry.')],
    rest=[('Ghent Patershol and Korenmarkt restaurants', None, 'Reserve a New Year\'s Eve table before you travel.')],
    nye='Ghent usually marks midnight on the water; whether there is a public show this year was not confirmed.',
    fw=('unverified', 'A Ghent display for 31 Dec 2026 was not confirmed. ' + BE_FW),
    sc=dict(quality=7.5, romance=7.5, wellness=6, area=8.5, nye=8))

add('belgium-lux', id='villa-vauban-ypres', name='Guesthouse Villa Vauban', unit='Double Room with Private Bathroom',
    country='BE', region='Westhoek, West Flanders', locality='Ypres (Ieper)', lat=50.8502, lng=2.8925,
    type='Adults-only guesthouse', cat='village-retreats',
    tags=['Ypres', 'adults only', 'garden view', 'walk to Menin Gate', 'short drive'],
    distinctive='An adults-only villa beside the Vauban ramparts, a walk from the Menin Gate and the Cloth Hall.',
    summary='A handsome guesthouse with large garden-view rooms, walk-in showers, minibar and a garden terrace, on the edge of Ypres\'s old town. The shortest continental drive in the collection.',
    why=['Booking.com 9.6 from 149 reviews', 'Only about 1 h 15 from Calais', 'Large 36 m² room',
         'The Last Post at the Menin Gate every evening at 20:00, including 31 Dec'],
    draw=['Breakfast not included', 'A town stay, not a rural retreat', 'No bath or spa',
          'A reflective, quiet town: no party atmosphere'],
    platform='Booking.com', url=bk('be/villa-vauban'), price=230, incl='Taxes and charges. Breakfast not included.',
    cancel='Partially refundable; pay the property before arrival', left=None, t=BK_T,
    ev='Booking.com rooms table listed two "Double Room with Private Bathroom" types at £230 for the dates.',
    rev=(9.6, 10, 149, 'Booking.com'), bed='Large double (king)', bath='Private bathroom', tub=False,
    shower='Walk-in shower', heat='Heating', kitchen='Coffee machine and minibar', size=36,
    parking='Free private parking on site', privacy='Room in a small adults-only guesthouse',
    well=dict(notes='No spa facilities.'), cin='12:00-20:00', cout='11:00',
    imgs=bki('be/villa-vauban', '486025368.jpg~219bb8f5fd55c6ec40e30201457cfe60e6fc1ceafc970c8caca71086bd98671e 947258823.jpg~66c6ef130984e9b858cd8a1bbf3272a90cc03fe9f95be546e23a6301a1a4bf0f 947263646.jpg~21ca8417509a7dd3d56a136886b5898680a103946eed5e05d5d20dab8f007e12 933025746.jpg~710fa7e43628166df2a745c57a33f9614535145f1a1ce98e4fad7ed1ac4e0b3a 933024060.jpg~c3f73a382f2a673c995ea07018d2093d7c0a857cc3b5422d57425741472d5273', 'Guesthouse Villa Vauban via Booking.com'),
    near=[('Menin Gate', 'Menenpoort, Ieper', 'historic', 'Last Post ceremony every evening at 20:00.'),
          ('Ypres Grote Markt and Cloth Hall', 'Grote Markt, Ieper', 'town', 'Rebuilt medieval square and In Flanders Fields Museum. Check holiday hours.'),
          ('Kemmelberg', 'Kemmelberg', 'viewpoint', 'Wooded hill with views across Flanders.'),
          ('Poperinge', 'Grote Markt, Poperinge', 'town', 'Hop town with Talbot House.')],
    rest=[('De Ruyffelaer', 'De Ruyffelaer, Ieper', 'Traditional Flemish cooking.'),
          ('In \'t Klein Stadhuis', 'In \'t Klein Stadhuis, Ieper', 'Brasserie on the Grote Markt.')],
    nye='The Last Post at 20:00, dinner on the square and a walk on the ramparts at midnight.',
    fw=('unverified', 'No confirmed display. ' + BE_FW),
    ev_nye=[dict(name='Last Post at the Menin Gate', status='confirmed', detail='Held every evening at 20:00 by the Last Post Association, all year.', source='https://www.lastpost.be/en/home')],
    sc=dict(quality=8, romance=7.5, wellness=3, area=8, nye=7.5))

add('belgium-lux', id='het-houten-paard-ypres', name='Het Houten Paard', unit='Suite',
    country='BE', region='Westhoek, West Flanders', locality='Ypres (Ieper)', lat=50.84659, lng=2.89094,
    type='Town-house suite', cat='hidden-gems',
    tags=['suite', 'under £200', 'Ypres', 'air conditioning', 'free parking'],
    distinctive='A 45 m² suite in the old town of Ypres for £171, the cheapest stay across the Channel.',
    summary='A large, air-conditioned suite a few minutes\' walk from the Menin Gate and Grote Markt, with free parking. With the £109 ferry it brings a European New Year in at around £340 all in.',
    why=['The best-value continental option found', 'A full 45 m² suite', 'Booking.com 9.3 from 175 reviews',
         'Short drive from Calais'],
    draw=['Check-in only from 18:00', 'Non-refundable', 'Breakfast not included', 'Functional rather than romantic interiors'],
    platform='Booking.com', url=bk('be/het-houten-paard'), price=171, incl='Taxes and charges. Breakfast not included.',
    cancel='Non-refundable (a refundable rate was £184 until 29 Dec)', left=None, t=BK_T,
    ev='Booking.com rooms table listed "Suite" at £171 for the dates.',
    rev=(9.3, 10, 175, 'Booking.com'), bed='Large double (king)', bath='Private bathroom', tub=None, shower='Not stated',
    heat='Heating and air conditioning', kitchen='Coffee machine and kettle', size=45, parking='Free parking',
    privacy='Private suite with private check-in', well=dict(notes='No spa facilities.'), cin='18:00-22:00', cout='10:30',
    imgs=bki('be/het-houten-paard', '23840210.jpg~19ef0cb5ea9fc6dbd974ac71402cc5c159b83a1b911c91cc9c38005a3e111a30 23840143.jpg~1b0d805ede49d523d84858d36d76d1050f25bdd94f1080292d95449400a860c3 23840258.jpg~3e1d19ab75e1eac6678bcf429bd3ef5ace1bea0f090fa677d591ace822350d5d 23840152.jpg~0833ca603774a2bcc4c450b6c6abb0fab407c5d13c10997adb2d6178c1e926b8 23840217.jpg~ddd346535678ff36ee9e5b212e5361e66f1946d4ae701a7b86044de2a715a06f', 'Het Houten Paard via Booking.com'),
    near=[('Menin Gate', 'Menenpoort, Ieper', 'historic', 'Last Post ceremony every evening at 20:00.'),
          ('Ypres Grote Markt and Cloth Hall', 'Grote Markt, Ieper', 'town', 'Check holiday hours for the museum.'),
          ('Tyne Cot Cemetery', 'Tyne Cot Cemetery', 'historic', 'The largest Commonwealth war cemetery. Always open.'),
          ('Kemmelberg', 'Kemmelberg', 'viewpoint', 'Wooded hill with views across Flanders.')],
    rest=[('De Ruyffelaer', 'De Ruyffelaer, Ieper', 'Traditional Flemish cooking.'),
          ('In \'t Klein Stadhuis', 'In \'t Klein Stadhuis, Ieper', 'Brasserie on the Grote Markt.')],
    nye='The Last Post at 20:00, dinner on the square, midnight on the ramparts.',
    fw=('unverified', 'No confirmed display. ' + BE_FW),
    ev_nye=[dict(name='Last Post at the Menin Gate', status='confirmed', detail='Held every evening at 20:00 by the Last Post Association, all year.', source='https://www.lastpost.be/en/home')],
    sc=dict(quality=7, romance=6.5, wellness=3, area=8, nye=7.5))

add('belgium-lux', id='chateau-des-eglantines', name='Le Château des Églantines', unit='Double Room with balcony',
    country='BE', region='Hainaut, Wallonia', locality='Montigny-le-Tilleul, Sambre valley', lat=50.38327, lng=4.35913,
    type='Château B&B', cat='chateaux-castles',
    tags=['château', 'hot tub', 'balcony', 'garden', 'free cancellation'],
    distinctive='A small château B&B with a hot tub, balcony rooms and free cancellation, for £230.',
    summary='A château-style house in gardens above the Sambre, with balcony rooms, a lounge and a hot tub listed among its facilities. Near the ruins of Aulne Abbey and the hill town of Thuin.',
    why=['A château and a hot tub within the budget', 'Booking.com 9.2', 'Free parking', 'Aulne Abbey ruins ten minutes away'],
    draw=['About 2 h 35 from Calais, so close to eight hours door to door', 'Edge of the Charleroi suburbs, not deep countryside',
          'Hot tub is a shared house facility; charges and winter hours not confirmed', 'Free cancellation ended on 29 Dec',
          'Only 83 reviews; breakfast extra'],
    platform='Booking.com', url=bk('be/le-chateau-des-eglantines'), price=230, incl='Taxes and charges. Breakfast not included.',
    cancel='Free cancellation before 29 Dec 2026', left=1, t=BK_T,
    ev='Booking.com rooms table listed "Double Room with Private Bathroom" at £230 with "We have 1 left".',
    rev=(9.2, 10, 83, 'Booking.com'), bed='Large double (king)', bath='Private bathroom', tub=None, shower='Not stated',
    heat='Heating', kitchen='Coffee machine', size=20, parking='Free private parking (garage listed)',
    privacy='Room with balcony in a small château B&B',
    well=dict(hotTub='Hot tub listed as a property facility (shared)', included=None, openOverNewYear=None,
              notes='Whether the hot tub is free, bookable or open in winter was not confirmed.'),
    cin='14:00-22:00', cout='11:00',
    imgs=bki('be/le-chateau-des-eglantines', '104548582.jpg~57fc4bd84987f8711f98038e520009f2db3dcf580d72e61aeda0fd7f6ff20996 104548480.jpg~e6c08d345de6f8efeac8c56d2f96063bd79d2d6f2d4629110b1267c567cfc3bc 104548412.jpg~5d9809185ce157224fc86c6daece3332595806c2e3982a589429aeabbdd7da36 102630862.jpg~bb28fa6ada3e3a22499f850b6a92a41f4034888573d8154fed05d999c9a34576 102899106.jpg~b022677274adfaac85f5aae6e66bb8e5e7e766d58add8f7af1217d19c2a6f154', 'Le Château des Églantines via Booking.com'),
    near=[('Aulne Abbey ruins', 'Abbaye d\'Aulne', 'historic', 'Romantic Cistercian ruins by the Sambre. Check winter access.'),
          ('Thuin', 'Beffroi de Thuin', 'town', 'Hilltop town with a UNESCO belfry and hanging gardens.'),
          ('Lacs de l\'Eau d\'Heure', 'Lacs de l\'Eau d\'Heure', 'nature', 'Belgium\'s largest lakes, for a New Year\'s Day walk.'),
          ('Charleroi', 'Place Charles II, Charleroi', 'town', 'Art Deco centre and museums.')],
    rest=[('Restaurants near Aulne Abbey and in Thuin', None, 'Reserve a New Year\'s Eve table before you travel.')],
    nye='Champagne on the balcony of a château, with a soak if the hot tub is running.',
    fw=('unverified', 'No confirmed display. ' + BE_FW),
    sc=dict(quality=7.5, romance=8, wellness=6.5, area=6.5, nye=6.5))


def build():
    out = {}
    for p in P:
        home = (p['lat'], p['lng'])
        near_pts, near = [], []
        for name, q, typ, note in p['near']:
            g = geocode(q, home)
            if g:
                near_pts.append(g)
                near.append(dict(name=name, type=typ, lat=g[0], lng=g[1], note=note, newYear=None))
            else:
                print('  ! no geocode:', p['id'], q, file=sys.stderr)
        for n, (mins, km) in zip(near, drive(home, near_pts) if near_pts else []):
            n['driveMin'], n['distanceKm'] = mins, km
        near = [n for n in near if n.get('driveMin') is not None and n['driveMin'] <= 75]
        rest = []
        for name, q, note in p['rest']:
            r = dict(name=name, driveMin=None, note=note, nyeStatus='unconfirmed', source=None)
            if q:
                g = geocode(q, home)
                if g:
                    d = drive(home, [g])[0]
                    if d[0] is not None and d[0] <= 60:
                        r['driveMin'], r['distanceKm'] = d
            else:
                r['driveMin'] = 0 if 'On site' in note else None
            rest.append(r)
        w = dict(hotTub=None, sauna=None, pool=None, fireplace=None, spa=None, included=None, extraCharges=None,
                 openOverNewYear=None, notes=None)
        w.update(p['well'])
        rec = dict(
            id=p['id'], name=p['name'], unitName=p['unit'], country=p['country'], region=p['region'],
            locality=p['locality'], lat=p['lat'], lng=p['lng'],
            coordsPrecision='approximate (platform map pin)' if p['platform'] == 'Airbnb' else 'property pin',
            type=p['type'], primaryCategory=p['cat'], tags=p['tags'], distinctive=p['distinctive'], summary=p['summary'],
            whyGo=p['why'], drawbacks=p['draw'],
            booking=dict(platform=p['platform'], url=p['url'], altUrls=[]),
            availability=dict(status='verified', checkedAt=p['t'], evidence=p['ev'], unitsLeft=p['left']),
            price=dict(currency='GBP', accommodation=p['price'], cleaningFee=0, touristTax=0, mandatoryExtras=[],
                       parkingFee=0, total=p['price'], verified=True, includes=p['incl'], cancellation=p['cancel'],
                       deposit=None, notes='Total as displayed by the platform for 2 adults, 31 Dec 2026 to 2 Jan 2027.'),
            reviews=dict(score=p['rev'][0], scale=p['rev'][1], count=p['rev'][2], source=p['rev'][3]),
            room=dict(bed=p['bed'], bathroom=p['bath'], bathtub=p['tub'], shower=p['shower'], heating=p['heat'],
                      kitchen=p['kitchen'], sizeSqm=p['size']),
            parking=p['parking'], privacy=p['privacy'], wellness=w, checkIn=p['cin'], checkOut=p['cout'],
            images=p['imgs'], nearby=near, restaurants=rest,
            nye=dict(summary=p['nye'], fireworks=dict(status=p['fw'][0], detail=p['fw'][1], source=None),
                     events=p.get('ev_nye', [])),
            assessment=p['sc'], sources=[p['url']], stretch=False, workstream=p['_ws'])
        out.setdefault(p['_ws'], []).append(rec)
    for ws, recs in out.items():
        json.dump(recs, open(os.path.join(ROOT, 'properties', ws + '.json'), 'w'), indent=1, ensure_ascii=False)
        print(ws, len(recs))
        for r in recs:
            print('  ', r['id'], '£%s' % r['price']['total'], 'near', [(n['name'][:18], n['driveMin']) for n in r['nearby']],
                  'rest', [x['driveMin'] for x in r['restaurants']])


if __name__ == '__main__':
    build()
