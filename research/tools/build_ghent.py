#!/usr/bin/env python3
"""The separate Near Ghent list, searched 29 December 2026: Airbnb, Booking.com and Vrbo, 31 Dec 2026 - 2 Jan 2027, 2 adults.
Writes only research/properties/ghent.json. Photos and prices come from research/tools/ghent-facts.json."""
import json, os
import build_lead as L
L.P.clear()
HERE = os.path.dirname(os.path.abspath(__file__))
F = json.load(open(os.path.join(HERE, 'ghent-facts.json')))
T = '2026-12-29T00:20:00Z'
SHOW = 'https://visit.gent.be/nl/agenda/vuurwerk-een-sprankelend-feest'
GENT = ('Ghent castle and canals', 'Gravensteen, Gent', 'historic', 'Moated castle, then the guildhalls along Graslei, lit up after dark.')
BAVO = ('St Bavo\'s Cathedral', 'Sint-Baafskathedraal, Gent', 'historic', 'Home of the Ghent Altarpiece. Check holiday opening.')
BOURG = ('Bourgoyen nature reserve', 'Bourgoyen, Gent', 'nature', 'Flooded winter meadows full of geese.')
OUD = ('Oudenaarde', 'Oudenaarde', 'town', 'Gothic town hall and the Tour of Flanders museum.')
GER = ('Geraardsbergen', 'Geraardsbergen', 'town', 'Steep cobbles, a famous climb and almond tarts.')
BRU = ('Bruges', 'Markt, Brugge', 'town', 'Canals and cobbles.')
DAM = ('Damme', 'Damme', 'village', 'Tiny canal town with a windmill.')
AAL = ('Aalst', 'Grote Markt, Aalst', 'town', 'Market square with one of the oldest belfries in the Low Countries.')
DEN = ('Dendermonde', 'Dendermonde', 'town', 'Belfry, béguinage and riverside walks.')
SML = ('Sint-Martens-Latem', 'Sint-Martens-Latem', 'village', 'Artists\' village on the river Leie.')
LEZ = 'Central Ghent is a low-emission zone. Register the car free online before driving inside the inner ring'


def go(i, key, name, unit, loc, typ, cat, bed, near, town, why, draw, text, line, sc, incl, cancel='Check the cancellation terms before you pay', nye=None, fee=0, **k):
    f = F[key]; plat = f['platform']
    url = {'Airbnb': lambda: L.ab(key), 'Booking.com': lambda: L.bk(key),
           'Vrbo': lambda: f'https://www.vrbo.com/en-gb/{key}?chkin=2026-12-31&chkout=2027-01-02&adults=2'}[plat]()
    well = k.pop('well', {}); well.setdefault('notes', 'No spa facilities.')
    L.add('ghent', id=i, name=name, unit=unit, country='BE', region='Near Ghent', locality=loc, lat=f['lat'], lng=f['lng'], type=typ, cat=cat,
          tags=k.pop('tags'), distinctive=line, summary=text, why=why + [f'{plat} score {f["score"]} from {f["count"]} reviews'], draw=draw,
          platform=plat, url=url, price=f['price'], incl=incl, cancel=cancel, left=None, t=T,
          ev=f'{plat} showed £{f["price"]} in total for 31 December to 2 January, two adults.',
          rev=(f['score'], 5 if plat == 'Airbnb' else 10, f['count'], plat), bed=bed, bath=k.pop('bath', 'Private bathroom'), tub=k.pop('tub', None),
          shower=k.pop('shower', 'Shower'), heat='Heating', kitchen=k.pop('kitchen', 'None'), size=k.pop('size', None),
          parking=k.pop('parking', 'Free private parking on site'), privacy=k.pop('privacy', 'Hotel room'), well=well,
          cin=k.pop('cin', 'Not stated'), cout=k.pop('cout', '11:00'), near=near,
          imgs=[{'url': u, 'credit': f'{name} via {plat}', 'sourceUrl': url.split('?')[0]} for u in f['pics']],
          rest=[(f'{town} restaurants', town, "Reserve a New Year's Eve table before you travel.")] + ([] if town == 'Gent' else [('Ghent restaurants', 'Korenmarkt, Gent', 'The biggest choice nearby. Reserve ahead.')]),
          nye=nye or 'Dinner nearby, then drive into Ghent for the midnight show over the water, or stay in with champagne.',
          fw=('confirmed', 'Ghent\'s official show at Portus Ganda, Voorhoutkaai: fireworks, lasers and music, from 23:00 with fireworks at midnight. Free. It is in the city, not at this stay. Do not bring your own fireworks.', SHOW),
          sc=dict(zip(('quality', 'romance', 'wellness', 'area', 'nye'), sc)))
    FEES[i] = fee


FEES = {}
TX, BF, NR = 'Taxes and charges', 'Taxes and charges; breakfast included', 'Non-refundable'
CITY = 'Dinner in the old town, then the midnight show over the water at Portus Ganda.'
FLAT = 'Whole ground-floor flat'
go('ghent-garden-flat', 'p8236779', 'Garden Flat by the Bourgoyen', FLAT, 'Ghent, 3 km from the centre', 'Architect-owned garden flat', 'architectural-unusual', 'King-size (two 90 x 210 cm mattresses)', [BOURG, GENT, BAVO], 'Gent',
   ['Your own flat and private garden, a minute from a nature reserve', 'Free private parking, and the owners say no city permit is needed', 'Owned by an architect and an interior designer'],
   ['Booking is by request, so the owner has to accept', 'Kitchenette with a microwave and no hob', 'Only three reviews on Vrbo'],
   'A calm white flat with a wall of glass onto its own leafy garden, on the edge of the Bourgoyen nature reserve. The old town is 3 km away, with a bus stop close by.', 'A calm garden flat beside a nature reserve, 3 km from the middle of Ghent', (8.5, 8.5, 4, 9, 9), 'Vrbo total including taxes and fees', NR, nye=CITY,
   tags=['garden', 'design', 'nature reserve', 'near the city', 'free parking'], bath='Private bathroom with a walk-in shower or bath-shower', kitchen='Kitchenette: microwave, fridge and coffee machine', privacy='Entire place', cin='From 16:00')
go('ghent-garden-flat-two', 'p8317010', 'Garden Flat by the Bourgoyen, No. 2', 'Whole ground-floor studio flat', 'Ghent, 3 km from the centre', 'Architect-owned garden flat', 'architectural-unusual', 'King-size (two 90 x 210 cm mattresses)', [BOURG, GENT, BAVO], 'Gent',
   ['The sister flat, with its own private garden', 'Free private parking', 'Nature reserve on the doorstep'],
   ['Booking is by request, so the owner has to accept', 'One open room; kitchenette with no hob', 'Only four reviews on Vrbo'],
   'The second flat in the same quiet architect-designed setting: one bright open room, a private garden and the Bourgoyen meadows next door.', 'The sister flat to the one above, with the same garden setting', (8.5, 8.5, 3, 9, 9), 'Vrbo total including taxes and fees', NR, nye=CITY,
   tags=['garden', 'design', 'nature reserve', 'near the city', 'free parking'], kitchen='Kitchenette: microwave, fridge and coffee machine', privacy='Entire place', cin='From 16:00')
go('wijndomein-leine', 'be/wijndomein-leine', 'Wijndomein Leine', 'Standard King Room', 'Opwijk', 'Vineyard hotel', 'architectural-unusual', 'Large double bed', [DEN, AAL, GENT], 'Opwijk',
   ['Dark green rooms with floor-to-ceiling glass', 'Set in its own vineyard', 'Terrace and a wine bar on site'],
   ['Breakfast is about £17 extra', 'New, with only 11 reviews', 'Further from Ghent than most here'],
   'A striking new wine estate with moody green rooms, terrazzo floors and a glass wall facing the vines. The best-looking rooms on this list.', 'Moody green rooms with a glass wall onto the vines', (9.5, 9, 3, 7, 8), TX, 'Full cost to cancel',
   tags=['vineyard', 'design', 'terrace', 'new', 'countryside'], size=27, cin='From 16:00', well=dict(notes='No spa facilities.'))
go('jezuietenplein-21', 'be/j21', 'Jezuietenplein 21', 'Deluxe Double Room with Shower', 'Oudenaarde', 'Townhouse bed and breakfast', 'village-retreats', 'Large double bed', [OUD, GER, GENT], 'Oudenaarde',
   ['Beautifully restored old house with calm, modern rooms', 'A short walk to the main square for dinner', 'Garden, terrace and bar'],
   ['Parking is on the street outside', 'Breakfast not included', 'Fireplaces in the photos are decorative'],
   'A handsome townhouse on a quiet square, redone in soft greys and pale oak with old marble fireplaces left in place. You can walk to dinner on the market square.', 'A softly restored townhouse a short walk from Oudenaarde\'s market square', (9, 8.5, 3, 8, 8), TX, NR,
   tags=['historic', 'design', 'town', 'walk to dinner', 'garden'], size=30, parking='Free street parking', privacy='Room in a small B&B', cin='15:00-18:00')
go('leeliam-tielt', '1755951736322510537', 'LeeLiam Boutique Stay', 'Private room with own entrance', 'Tielt', 'Boutique garden room', 'hidden-gems', 'Double bed', [BRU, SML, GENT], 'Tielt',
   ['Soft pink and rattan room with a sitting area', 'Own entrance, and the garden to use', 'Halfway between Ghent and Bruges'],
   ['Your shower is in a separate room, though only you use it', 'No kitchen, just a mini fridge and coffee', 'Only five reviews so far'],
   'A warm, pretty room for two with a curved sofa, low lamps and dried grasses. You get your own entrance, toilet and shower.', 'A warm pink hideaway halfway between Ghent and Bruges', (8, 8.5, 3, 7.5, 7.5), 'Airbnb total for the stay, including fees',
   tags=['design', 'garden', 'good for the price', 'cosy'], kitchen='None (mini fridge and coffee)', parking='Free street parking', bath='Private toilet, plus a separate shower room only you use', privacy='Private room with its own entrance')
go('liziejacko-moortsele', '1030419617624061302', 'Liziejacko', 'Private apartment', 'Moortsele, Oosterzele', 'Village apartment', 'village-retreats', 'Double bed', [GENT, OUD, GER], 'Oosterzele',
   ['Whole apartment with a balcony over the garden', 'Sauna and swimming pond you can book', 'Village train to Ghent, six minutes\' walk away'],
   ['The sauna is €30 a day extra', 'Attached to the owners\' house', 'Only four reviews so far'],
   'A cosy flat with a warm wood kitchen and a dark-tiled shower, at the edge of the Flemish Ardennes. Ask to use the sauna in the garden pool house.', 'A village flat with a sauna in the garden and a train to Ghent', (8, 8, 7.5, 8, 8), 'Airbnb total for the stay. The sauna costs extra.',
   tags=['sauna', 'garden', 'village', 'balcony', 'free parking'], kitchen='Full kitchen', privacy='Entire place', parking='Free parking on site',
   well=dict(sauna='In the garden pool house, for an extra charge', extraCharges='Sauna and pond €30 a day.', included=False, notes='Tell the hosts when you want to use it.'))
# Left out: Hotel B Boskapelhoeve, Buggenhout. Free and lovely, but 8 h 17 door to door.
go('q-studio-herzele', 'be/q-b-amp-b', 'Q Studio', 'Deluxe Queen Studio', 'Herzele', 'Garden studio', 'hidden-gems', 'Large double bed', [GER, OUD, GENT], 'Herzele',
   ['A whole 40 m² studio for £184', 'Smart kitchen, big shower and a terrace', 'Free cancellation until 30 December'],
   ['The outdoor pool is seasonal', 'Booking.com also lists a hot tub, so ask whether it runs in winter', 'In a residential street'],
   'A roomy, modern studio with dark curtains, a proper kitchen and its own terrace, between Ghent and the Flemish Ardennes. The cheapest whole place on this list.', 'A roomy modern studio with its own terrace, for very little', (8, 7.5, 4, 7.5, 7.5), TX, 'Free cancellation until 30 December',
   tags=['modern', 'terrace', 'good for the price', 'free parking'], size=40, kitchen='Private kitchen', privacy='Entire place', cin='15:30-22:00')
go('riche-terre-damme', 'be/riche-terre-chambres-d-hotes', 'Riche Terre', 'Superior Double Room', 'Damme', 'Countryside bed and breakfast', 'countryside-cottages', 'Large double bed', [DAM, BRU, GENT], 'Damme',
   ['Seven kilometres from Bruges', 'Balcony, bath and countryside views', 'Breakfast included'],
   ['Closer to Bruges than Ghent', 'On a road, though guests call it quiet', NR],
   'Soft green rooms with wall-washed light and leaf murals, in the polder country outside Bruges. Guests rate the breakfast as exceptional.', 'Soft green rooms and a big breakfast in the fields outside Bruges', (8, 8, 3, 8.5, 8), BF, NR,
   tags=['countryside', 'breakfast included', 'balcony', 'near Bruges'], bath='Private bathroom with bath', tub=True, size=37, privacy='Room in a small B&B', cin='14:00-19:00',
   nye='Dinner in Bruges or Damme and a quiet midnight. Ghent\'s fireworks are a longer drive from here.')
go('jam-ghent', '1610203174760362596', 'JAM Ghent', 'Double Room', 'Ghent', 'Converted barracks hotel', 'architectural-unusual', 'Double bed', [GENT, BAVO, BOURG], 'Gent',
   ['Playful design in a grand old barracks', 'Small pool on the roof', '15 to 20 minutes\' walk to the old town'],
   ['Parking is about €19 a night, included in our total, and spaces are limited', 'Its restaurant was marked temporarily closed', LEZ],
   'Bright patchwork quilts, exposed concrete and a rooftop plunge pool inside a red-brick former barracks. The most fun place in the city itself.', 'A playful city hotel with a rooftop pool, in an old barracks', (8.5, 7.5, 4, 9, 9), 'Airbnb total for the stay, including fees', nye=CITY, fee=31.74,
   tags=['city', 'design', 'rooftop pool', 'walk to dinner'], parking='Underground, about €19 a night. Reserve ahead', cin='From 15:00', well=dict(pool='Shared rooftop plunge pool', notes='Ask whether the rooftop pool is open in winter.'))
go('hotel-chamade-ghent', 'be/bwchamade', 'Hotel Chamade', 'Comfort Twin Room', 'Ghent', 'City hotel', 'hidden-gems', 'Two single beds, pushed together in the photos', [GENT, BAVO, BOURG], 'Gent',
   ['In Ghent, near the main station', 'Freshly done rooms in pale oak', 'Free parking, rare in the city'],
   ['Parking spaces are limited, so ask for one', 'Two mattresses rather than one: ask for them together', 'A smart hotel, not a hideaway. ' + LEZ],
   'A well-run hotel by Sint-Pieters station with slatted oak headboards and stone bathrooms. Take the tram in for dinner and the fireworks.', 'Pale oak rooms and free parking inside Ghent', (8, 6.5, 2, 9, 9), TX, NR, nye=CITY,
   tags=['city', 'modern', 'free parking'], size=23, parking='Free, but spaces are limited', cin='15:00-23:00')
go('astoria-ghent', 'be/hotelastoriagent', 'Hotel Astoria Gent', 'Sweet Room', 'Ghent', 'City hotel', 'hidden-gems', 'Large double bed', [GENT, BAVO, SML], 'Gent',
   ['Near Ghent\'s main station', 'Warm neutral rooms and a garden', 'Private parking with chargers'],
   ['Parking is €15 a night, included in our total', 'Small room at 18 m²; ask for a renovated one', 'Full cost to cancel. ' + LEZ],
   'A small hotel behind the station with some lovely renovated rooms in warm plaster tones. Rooms vary, so ask for a new one.', 'A small, warm city hotel with its own car park', (7.5, 7, 3, 9, 9), TX, 'Full cost to cancel', nye=CITY, fee=25.06,
   tags=['city', 'garden', 'parking'], size=18, parking='Private, €15 a night', cin='15:00-20:00')
go('flanders-cobblestone-brakel', 'be/cobblestone-lodge', 'Flanders Cobblestone', 'One-Bedroom Apartment with Terrace', 'Brakel', 'Modern apartment', 'village-retreats', 'Two single beds, side by side', [OUD, GER, GENT], 'Brakel',
   ['65 m² to yourselves, with a terrace', 'New, calm interiors and a full kitchen', 'Restaurant and bar in the building'],
   ['Two single beds pushed together', 'Popular with cyclists', NR],
   'A whole new-build apartment with an oak-slat bedroom, a green velvet sofa and a proper kitchen, in the middle of the Flemish Ardennes.', 'A big, calm new apartment in the Flemish hills', (8, 7, 2, 7.5, 7), TX, NR,
   tags=['modern', 'terrace', 'hills', 'free parking'], size=65, kitchen='Private kitchen', privacy='Entire place', cin='15:00-18:00')
go('hostellerie-de-biek', 'be/hostellerie-de-biek', 'Hostellerie De Biek', 'Standard Double Room', 'Moorsel, Aalst', 'Courtyard inn', 'village-retreats', 'Large double bed', [AAL, DEN, GENT], 'Aalst',
   ['Exposed brick rooms around a courtyard', 'Two restaurants on site', 'Free private parking'],
   ['Rooms vary; the brick ones are the ones to ask for', 'Breakfast is about £15 extra', NR],
   'An old village inn with brick-walled rooms, mustard curtains and a courtyard fountain. Ask whether the restaurant has a New Year\'s Eve table left.', 'Exposed brick and a courtyard, with dinner downstairs', (7.5, 7.5, 2, 7, 7.5), TX, NR,
   tags=['village', 'courtyard', 'restaurant on site', 'free parking'], size=20, cin='16:00-23:00')
go('aparthotel-acacia-eeklo', 'be/aparthotel-acacia', 'Aparthotel Acacia', 'Standard Studio', 'Eeklo', 'Studio with kitchenette', 'hidden-gems', 'Large double bed', [GENT, DAM, BRU], 'Eeklo',
   ['Recently renovated, with painted beams', 'Kitchenette and free private parking', 'Good base for Ghent and Bruges'],
   ['Compact at 25 m²', 'Breakfast is about £18 extra', NR],
   'A renovated studio with white beams, olive bedding and warm lighting, in a small town north-west of Ghent.', 'A neat beamed studio between Ghent and Bruges', (7.5, 7, 2, 7.5, 7), TX, NR,
   tags=['modern', 'free parking', 'town'], size=25, kitchen='Kitchenette', privacy='Entire studio', cin='16:00-22:00')

if __name__ == '__main__':
    L.build()
    f = os.path.join(HERE, '..', 'properties', 'ghent.json')
    X = json.load(open(f))
    for x in X['properties'] if isinstance(X, dict) else X: x['price']['parkingFee'] = FEES[x['id']]; x['nye']['fireworks']['source'] = SHOW
    json.dump(X, open(f, 'w'), ensure_ascii=False, indent=1)
