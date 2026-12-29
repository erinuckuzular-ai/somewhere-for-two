#!/usr/bin/env python3
"""The separate Brussels and Antwerp lists, searched 29 December 2026: Airbnb, Booking.com and Vrbo, 31 Dec 2026 - 2 Jan 2027, 2 adults.
Writes only research/properties/brussels.json and antwerp.json. Photos, prices and scores come from brussels-antwerp-facts.json."""
import json, os
import build_lead as L
L.P.clear()
HERE = os.path.dirname(os.path.abspath(__file__))
F = json.load(open(os.path.join(HERE, 'brussels-antwerp-facts.json')))
T = '2026-12-29T00:40:00Z'
EUR = 0.8353  # the same dated rate as the rest of the site
CITY = {
    'brussels': dict(region='Brussels', rest=('Brussels restaurants', 'Grand-Place, Bruxelles', "The biggest choice nearby. Reserve a New Year's Eve table before you travel."),
        src='https://bruxellessecrete.com/en/free-event-atomium-new-years-eve-brussels/',
        fw="Free show at the Atomium: DJ from 21:00, lasers at 23:50 and fireworks at midnight, ending at 01:00. It is in the city, not at this stay. Do not bring your own fireworks.",
        nye='Dinner, then the free midnight fireworks at the Atomium, or stay in with champagne and chocolates.'),
    'antwerp': dict(region='Antwerp', rest=('Antwerp restaurants', 'Grote Markt, Antwerpen', "The biggest choice nearby. Reserve a New Year's Eve table before you travel."),
        src='https://www.brusselstimes.com/1897364/city-of-antwerp-will-launch-fireworks-over-river-scheldt',
        fw="Antwerp's free show over the Scheldt at midnight, best from the quays between Sint-Michielskaai and De Gerlachekaai. It is in the city, not at this stay. Personal fireworks are banned there.",
        nye='Dinner, then the free midnight fireworks over the Scheldt in Antwerp, or stay in with champagne and chocolates.'),
}
GP = ('Grand-Place', 'Grand-Place, Bruxelles', 'historic', 'Gilded guildhalls, best after dark. Chocolate and waffles all around it.')
SAB = ('Sablon', 'Place du Grand Sablon, Bruxelles', 'town', 'The chocolate square.')
ATO = ('Atomium', 'Atomium, Bruxelles', 'architecture', 'Where the midnight fireworks are.')
SON = ('Sonian Forest', 'Groenendaal, Hoeilaart', 'nature', 'Tall beech woods on the edge of the city.')
WAT = ('Waterloo battlefield', "Butte du Lion, Braine-l'Alleud", 'historic', 'Climb the Lion\'s Mound. Check holiday opening.')
PAJ = ('Gaasbeek Castle', 'Kasteel van Gaasbeek, Lennik', 'historic', 'Castle and park in the Pajottenland hills. The castle closes for winter, so go for the park.')
ANT = ('Antwerp old town', 'Grote Markt, Antwerpen', 'historic', 'Guildhalls, the cathedral and brown cafes.')
MAS = ('MAS and the docks', 'Museum aan de Stroom, Antwerpen', 'architecture', 'Red sandstone tower with a view. Check holiday opening.')
MEC = ('Mechelen old town', 'Grote Markt, Mechelen', 'town', "A cathedral tower and a compact old centre.")
LIE = ('Lier', 'Grote Markt, Lier', 'town', 'Pretty small town with a beguinage and an astronomical clock tower.')
LB = 'Brussels is a low-emission zone. Register the car online first. It is free'
LA = 'Central Antwerp is a low-emission zone. Register the car online first. It is free'
TX, BF, NR = 'Taxes and charges', 'Taxes and charges; breakfast included', 'Non-refundable'
FREE = 'Free private parking on site'
EXTRA = {}


def go(ws, i, key, name, unit, loc, typ, cat, bed, near, town, why, draw, text, line, sc, incl=TX, cancel=NR, park=0, **k):
    """park = euros a night for parking."""
    f = F[key]; c = CITY[ws]; plat = 'Airbnb' if key.isdigit() else 'Booking.com'
    url = L.ab(key) if key.isdigit() else L.bk('be/' + key)
    book = k.pop('direct', None)  # (link, evidence) when booking with the hotel itself is cheaper; scores and photos still come from plat
    well = k.pop('well', {}); well.setdefault('notes', 'No spa facilities.')
    L.add(ws, id=i, name=name, unit=unit, country='BE', region=c['region'], locality=loc, lat=f['lat'], lng=f['lng'], type=typ, cat=cat,
          tags=k.pop('tags'), distinctive=line, summary=text, why=why + [f'{plat} score {f["score"]} from {f["count"]:,} reviews'], draw=draw,
          platform='the hotel’s own site' if book else plat, url=book[0] if book else url, price=f['price'], incl=incl, cancel=cancel, left=None, t=k.pop('checked', T),
          ev=book[1] if book else f'{plat} showed £{f["price"]} in total for 31 December to 2 January, two adults.',
          rev=(f['score'], 5 if plat == 'Airbnb' else 10, f['count'], plat), bed=bed, bath=k.pop('bath', 'Private bathroom'), tub=k.pop('tub', None),
          shower=k.pop('shower', 'Shower'), heat='Heating', kitchen=k.pop('kitchen', 'None'), size=k.pop('size', None),
          parking=k.pop('parking', FREE), privacy=k.pop('privacy', 'Hotel room'), well=well,
          cin=k.pop('cin', 'Not stated'), cout='11:00', near=near,
          imgs=[{'url': u, 'credit': f'{name} via {plat}', 'sourceUrl': url.split('?')[0]} for u in f['pics']],
          rest=([] if town == 'city' else [(f'{town[0]} restaurants', town[1], "Reserve a New Year's Eve table before you travel.")]) + [c['rest']],
          nye=k.pop('nye', c['nye']), fw=('confirmed', c['fw'], c['src']),
          sc=dict(zip(('quality', 'romance', 'wellness', 'area', 'nye'), sc)))
    EXTRA[i] = (round(park * 2 * EUR, 2), c['src'])


B, A = 'brussels', 'antwerp'
CITY_NEAR = [GP, SAB, ATO]
# ── Brussels ──
go(B, 'royal-horses-overijse', 'royal-horses', 'Royal Horses', 'Deluxe King Room', 'Overijse, 10 km from Brussels', 'Adults-only suite', 'countryside-cottages', 'Large double bed', [SON, WAT, GP], ('Overijse', 'Overijse'),
   ['70 m² with your own kitchen', 'Adults only, with a garden and courtyard', 'Free parking, outside the city\'s low-emission zone'],
   ['You need to drive or take a taxi into Brussels', 'The chandelier look is a little glamorous', NR],
   'A huge, high-ceilinged room with dark wood floors, a teal velvet bed and a crisp new bathroom, beside the Sonian Forest. Adults only.', 'A huge adults-only room by the forest, with Brussels close by', (8, 8.5, 3, 8, 8),
   tags=['adults only', 'garden', 'near the forest', 'free parking'], size=70, kitchen='Private kitchen', privacy='Room with its own kitchen')
go(B, 'kamerrijk-pepingen', 'kamerrijk', 'Kamerrijk', 'King Room', 'Pepingen, 17 km from Brussels', 'Village bed and breakfast', 'countryside-cottages', 'Large double bed', [PAJ, GP, SAB], ('Halle', 'Grote Markt, Halle'),
   ['Beautifully decorated, with a rainfall shower behind glass', 'In the green Pajottenland hills, where lambic beer comes from', 'Free parking, and the cheapest here but one of the prettiest'],
   ['Breakfast is extra', 'You need the car for dinner', NR],
   'Bird and blossom wallpaper, velvet chairs, soft linen and colour-tiled bathrooms, in a village in lambic beer country.', 'The prettiest rooms on the list, in lambic beer country', (9, 8.5, 3, 7.5, 7.5),
   tags=['design', 'countryside', 'good for the price', 'free parking'], size=20, privacy='Room in a small B&B')
go(B, 'viticolo-tubize', 'viticolo-chambres-et-gites', 'Viticolo', 'Large Double Room', 'Tubize, 22 km from Brussels', 'Attic suite', 'hidden-gems', 'Large double bed, plus a sofa bed', [WAT, PAJ, GP], ('Halle', 'Grote Markt, Halle'),
   ['50 m² with a sitting area and its own terrace', 'Slatted wood walls and a big walk-in shower', 'Free parking on site'],
   ['Tubize itself is an ordinary small town', 'You need the car for the city', NR],
   'A snug new attic suite in slatted oak and charcoal, with a corner sofa and sliding doors to a terrace.', 'A snug wood-lined attic suite with a terrace', (8.5, 8, 3, 7, 7),
   tags=['modern', 'terrace', 'good for the price', 'free parking'], size=50, privacy='Room in a small B&B')
go(B, 'pestana-schuman', 'aloft-brussels-schuman', 'Pestana Brussels Schuman', 'Superior King Room', 'European Quarter, Brussels', 'City hotel', 'hidden-gems', 'Large double bed', CITY_NEAR, 'city',
   ['Roomy at 28 m², with an open double-sink bathroom', 'Big windows over the city', 'Parking at the hotel'],
   ['Parking is about €25 a night, included in our total', 'The European Quarter goes quiet at New Year', NR + '. ' + LB],
   'A big king room with a city-map headboard and wide windows. The best-value proper hotel in the city for your nights.', 'The best-value big hotel room in the city', (8, 7, 2, 9, 9), park=25,
   tags=['city', 'modern', 'views'], size=28, parking='At the hotel, about €25 a night', cin='15:00-23:00')
go(B, 'nhow-brussels-bloom', 'nh-brusselsbloom', 'nhow Brussels Bloom', 'nhow Room Atelier', 'Botanique, Brussels', 'Art hotel', 'architectural-unusual', 'Large double bed, on request', CITY_NEAR, 'city',
   ['Black-tiled showers, raw wood and good lighting', 'Opposite the Botanique gardens', 'Walk to the Grand-Place'],
   ['Ask for the double bed when you book', 'Parking is about €27 a night, included in our total', 'Full cost to cancel. ' + LB],
   'Dark ceilings, pale timber beds and a different artwork in every room. The most characterful of the city hotels.', 'A dark, arty city hotel you can walk home to', (8.5, 7.5, 2, 9, 9), park=27, cancel='Full cost to cancel',
   tags=['city', 'design', 'art', 'walk to dinner'], size=24, parking='Private, about €27 a night', cin='15:00-00:00')
go(B, 'eurostars-avenue-louise', 'brussels-belgium', 'Eurostars Avenue Louise', 'Double Room', 'Avenue Louise, Brussels', 'City hotel', 'hidden-gems', 'Double, on request (you choose the bed type)', CITY_NEAR, 'city',
   ['Warm low lighting, dark wood and marble bathrooms', 'On Brussels\' smartest shopping avenue', 'Quiet, grown-up feel'],
   ['The photos may show a bigger room type than this one', 'We could not confirm the parking price, so €25 a night is our estimate', 'Full cost to cancel. ' + LB],
   'Buttoned leather headboards, hidden lighting and veined marble. The most classically comfortable of the city hotels.', 'Low light, dark wood and marble on Avenue Louise', (8, 7.5, 2, 9, 8.5), park=25, cancel='Full cost to cancel',
   tags=['city', 'modern', 'shopping'], parking='Public car parks nearby, estimated at €25 a night', cin='From 15:00')
go(B, 'l-avenue-brussels', 'l-avenue', 'L-Avenue', 'Deluxe Double Room', 'Avenue Louise, Brussels', 'Design aparthotel', 'architectural-unusual', 'Large double bed', CITY_NEAR, 'city',
   ['The highest-rated city stay here', 'Your own kitchenette for champagne and a late breakfast', 'Slate shower and huge windows over the avenue'],
   ['Above your £550 maximum', 'The hotel car park is low, so check the height limit', NR + '. ' + LB],
   'A calm, glass-walled room with a slate shower and a small kitchen, looking over the trees of Avenue Louise.', 'A calm design room with a kitchen, and the best city reviews', (9, 8, 2, 9, 8.5), park=21,
   tags=['city', 'design', 'kitchen'], size=23, kitchen='Kitchenette', parking='Underground, about €21 a night. Low ceiling', cin='From 16:00')
go(B, 'jam-brussels', '1610201945081149062', 'JAM Brussels', 'Double Room', 'Saint-Gilles, Brussels', 'Converted art school hotel', 'architectural-unusual', 'Double bed', CITY_NEAR, 'city',
   ['Raw concrete, plywood and patchwork throws', 'In a lively area full of bars', 'Small pool on the roof'],
   ['Above your £550 maximum', 'Parking is about €19 a night if a space is free, included in our total', 'Rooms are compact. ' + LB],
   'The Brussels sister of the playful JAM hotels: rough concrete, warm plywood and a rooftop pool, in a former art school.', 'A playful concrete and plywood hotel with a rooftop pool', (8, 7.5, 4, 9, 9), incl='Airbnb total for the stay, including fees', cancel='Check the cancellation terms before you pay', park=19,
   tags=['city', 'design', 'rooftop pool'], size=16, parking='In front of the hotel, €19 a night, if a space is free', well=dict(pool='Shared rooftop pool', notes='Ask whether the rooftop pool is open in winter.'))
go(B, 'bb-hotel-louise', 'qbic-brussels', 'B&B HOTEL Brussels Louise', 'Superior Double Room', 'Avenue Louise, Brussels', 'Colourful city hotel', 'hidden-gems', 'Extra-large double bed', CITY_NEAR, 'city',
   ['Free cancellation until 14:00 on 31 December', 'Comic-strip headboards, very Brussels', 'Extra-large bed and a garden or city view'],
   ['Slightly above your £550 maximum', 'Parking is about €20 a night if a space is free, included in our total', LB],
   'A bright, funny room with comic-strip headboards and teal bed frames. The safest booking here, since you can cancel on the day.', 'A comic-strip hotel you can cancel on the day', (7.5, 6.5, 2, 9, 8.5), cancel='Free cancellation until 14:00 on 31 December', park=20,
   tags=['city', 'colourful', 'free cancellation'], size=24, parking='At the hotel, about €20 a night, if a space is free', cin='15:00-00:00')
go(B, 'moxy-brussels', 'moxy-brussels-city-center', 'Moxy Brussels City Center', 'Moxy Queen Room', 'Porte de Namur, Brussels', 'City hotel with a bar', 'hidden-gems', 'Large double bed', CITY_NEAR, 'city',
   ['Tan leather, pale wood and moody blue walls', 'Free cancellation before 31 December', 'Short walk to Sablon for chocolate'],
   ['Above your £550 maximum, and a small 17 m² room', 'We could not confirm the parking price, so €25 a night is our estimate', LB],
   'A small, good-looking room with leather window seats and a lively bar downstairs, between Avenue Louise and the old town.', 'Small and good-looking, a short walk from the chocolate square', (8, 7, 1, 9, 9), cancel='Free cancellation before 31 December', park=25,
   tags=['city', 'modern', 'bar', 'walk to dinner'], size=17, parking='Limited at the hotel, or public car parks nearby. Estimated at €25 a night', cin='From 15:00')
go(B, 'welcome-to-my-place', 'b-amp-b-welcome-to-my-place', 'Welcome to My Place', 'Small Double Room', 'Saint-Josse, Brussels', 'Adults-only bed and breakfast', 'hidden-gems', 'Large double bed', CITY_NEAR, 'city',
   ['Dark, cosy room in a real Brussels house', 'Adults only', 'The cheapest stay here inside the city'],
   ['A small room', 'No parking of its own, so €25 a night is our estimate for a car park', NR + '. ' + LB],
   'A little chocolate-brown bedroom with a paper-flower lamp and a neat slate shower room, in a small adults-only townhouse.', 'A small, dark and cosy townhouse room for less', (7.5, 7.5, 1, 8.5, 8.5), park=25,
   tags=['city', 'adults only', 'good for the price'], parking='Public car park nearby, estimated at €25 a night', privacy='Room in a small B&B', cin='16:30-23:00')
go(B, 'dolce-la-hulpe', 'dolce-la-hulpe-brussels', 'Dolce by Wyndham La Hulpe', 'Superior Room', 'La Hulpe, in the Sonian Forest', 'Forest spa hotel', 'spa-wellness', 'Double bed', [SON, WAT, GP], ('La Hulpe', 'La Hulpe'),
   ['Floor-to-ceiling windows into the trees', 'Spa on site', 'Free cancellation before 30 December'],
   ['A big conference hotel, so the least intimate here', 'Ask what the spa costs and its New Year hours', 'Breakfast is about £27 extra'],
   'Wide glass walls looking straight into the Sonian Forest, robes in the bathroom and a spa downstairs.', 'A spa hotel with glass walls onto the forest', (7.5, 7, 7, 8, 7.5), cancel='Free cancellation before 30 December',
   tags=['forest', 'spa', 'free cancellation'], size=28, parking='On site. Check whether there is a charge', well=dict(notes='Spa on site. Ask what it costs and when it opens over New Year.'))
go(B, 'the-hoxton-brussels', 'the-hoxton-brussels', 'The Hoxton, Brussels', 'Cosy, with skyline view', 'Botanique', 'Design hotel', 'architectural-unusual', 'Queen-size bed', CITY_NEAR, 'city',
   ['Lovely warm rooms with a skyline view', 'Its own New Year\'s Eve: dinner, a cabaret or a rooftop party with fireworks views', 'By the Botanique gardens, close to the centre'],
   ['Well above your £550 maximum', 'A party hotel on the night, so not a quiet New Year', 'Public car park next door. We could not confirm the price, so €25 a night is our estimate. ' + LB],
   'A curved patterned headboard, lamplight, a pink basin against navy tiles and a view over the city, in a hotel with its own big New Year\'s Eve. The splurge on this list.', 'The splurge: warm rooms, skyline views and a rooftop party', (9, 7.5, 2, 9, 9.5), incl='Hotel\'s own total, €518.20 including taxes and fees', cancel='Check the terms on the hotel site. The same room on Booking.com was non-refundable', park=25,
   tags=['city', 'design', 'views', 'party', 'walk to dinner'], size=20, parking='Indigo public car park next door, estimated at €25 a night', checked='2026-12-29T01:00:00Z',
   nye='Four-course Peruvian dinner at the hotel from €99, at 18:30 or 21:00, then a choice of cabaret or the rooftop party. Tickets are separate and may sell out.',
   direct=('https://booking.thehoxton.com/en-US?hotelCode=hoxton.brussels-brussels&checkin=2026-12-31&checkout=2027-01-02&rooms-total=1&rooms%5B0%5D.adults=2&location=brussels', 'The hotel site showed €518.20 in total for 31 December to 2 January, two adults. Booking.com showed £463 for the same room.'))
# ── Antwerp ──
go(A, 'urban-chic-mechelen', 'urbanchic-apartment-in-the-heart-of-mechelen', 'Urban Chic Apartment', 'Deluxe Apartment', 'Mechelen, 25 km from Antwerp', 'Whole apartment', 'village-retreats', 'Extra-large double bed', [MEC, ANT, LIE], ('Mechelen', 'Grote Markt, Mechelen'),
   ['A whole 65 m² apartment in the old town', 'Free private parking, rare this central', 'Full kitchen for a private New Year\'s Eve dinner'],
   ['In Mechelen, between the two cities, not in Antwerp', 'Free cancellation ends before 30 December', 'No spa or fireplace'],
   'Tall windows, herringbone floors, a curved rust-red sofa and a proper kitchen, in the middle of a handsome small city halfway between Antwerp and Brussels.', 'A whole stylish apartment in the old town, with parking', (9.5, 8.5, 2, 8.5, 8.5), cancel='Free cancellation before 30 December',
   tags=['design', 'whole place', 'walk to dinner', 'free parking'], size=65, kitchen='Full kitchen', privacy='Entire place', cin='15:00-00:00')
go(A, 'porta-superia-mechelen', 'porta-superia-b-amp-b', 'Porta Superia', 'Deluxe Junior Suite', 'Mechelen, 25 km from Antwerp', 'Boutique bed and breakfast', 'architectural-unusual', 'Extra-large double bed', [MEC, ANT, LIE], ('Mechelen', 'Grote Markt, Mechelen'),
   ['45 m² suite with a gilded ceiling and arched windows', 'Mustard and teal, with a velvet swivel chair', 'Mechelen\'s old centre is a walk away'],
   ['Just above your £550 maximum', 'We could not confirm the parking price, so €15 a night is our estimate', 'Breakfast is extra. ' + NR],
   'The showstopper: a gold-ceilinged salon with herringbone floors, arched windows and a deep green bed.', 'A gold-ceilinged suite with arched windows', (9.5, 9, 2, 8.5, 8.5), park=15,
   tags=['design', 'historic', 'suite', 'walk to dinner'], size=45, parking='Parking available, estimated at €15 a night', privacy='Room in a small B&B', cin='16:00-18:00')
go(A, 'martins-patershof', 'martin-s-patershof', "Martin's Patershof", 'Superior Double Room in Church area', 'Mechelen, 25 km from Antwerp', 'Hotel in a former church', 'architectural-unusual', 'Large double bed', [MEC, ANT, LIE], ('Mechelen', 'Grote Markt, Mechelen'),
   ['You sleep inside a converted 19th-century church', 'Bath in the room', 'Free cancellation before 30 December'],
   ['Hotel parking was €32 a night in a guest review and cannot be reserved; it is included in our total', 'Rooms vary, and the photos show several types', 'Breakfast is about £23 extra'],
   'Bedrooms built into the body of a church, with dark four-poster beds and deep baths. Ask for a room with a window onto the old stonework.', 'A hotel room built inside a church', (8.5, 9, 3, 8.5, 8.5), cancel='Free cancellation before 30 December', park=32,
   tags=['historic', 'converted church', 'bath', 'walk to dinner'], size=20, bath='Private bathroom with bath', tub=True, shower='Shower over the bath', parking='Small hotel garage, about €32 a night, or a public car park two minutes away', cin='15:00-23:00')
go(A, 'escape-to-unwind', 'escape-to-unwind', 'Escape to Unwind', 'Double Room with Terrace', 'Putte, 26 km from Antwerp', 'Countryside bed and breakfast', 'countryside-cottages', 'Extra-large double bed', [LIE, MEC, ANT], ('Lier', 'Grote Markt, Lier'),
   ['The best guest score on this list', '50 m² under the beams, with a private-feeling terrace over the fields', 'Breakfast and parking included'],
   ['Check-in is only 18:00 to 18:30', 'The listing mentions a hot tub and sauna. Ask if they run in winter and what they cost', NR],
   'A big charcoal attic room with old beams, a wide terrace and nothing but fields beyond.', 'A big beamed room with a terrace over the fields', (8.5, 8.5, 5, 7.5, 7.5), incl=BF,
   tags=['countryside', 'terrace', 'breakfast included', 'free parking'], size=50, privacy='Room in a small B&B', cin='18:00-18:30', well=dict(notes='The listing mentions a hot tub, a sauna and a seasonal outdoor pool. We could not confirm they are open or free over New Year.'))
go(A, 'via-antwerp', 'via-antwerp', 'Via Antwerp', 'Superior King Room', 'Antwerp', 'City hotel', 'hidden-gems', 'Extra-large double bed', [ANT, MAS, MEC], 'city',
   ['The only one here actually in Antwerp', 'Warm new rooms in sand and clay tones', 'Extra-large bed and a city view'],
   ['Just above your £550 maximum', 'Parking is €25 a day, first come first served, included in our total', NR + '. ' + LA],
   'A fresh, softly lit room in warm neutrals with a curved headboard and an arty wallpaper wall, on the edge of the centre.', 'Warm, freshly done rooms in Antwerp itself', (8, 7, 1, 9, 9), park=25,
   tags=['city', 'modern', 'walk to dinner'], size=18, parking='At the hotel, €25 a day, cannot be reserved', cin='15:00-00:00')
go(A, 'hotel-guzy-lier', 'guzy', 'Hotel Guzy', 'Superior King Room', 'Lier, 17 km from Antwerp', 'Small town hotel', 'village-retreats', 'Extra-large double bed', [LIE, ANT, MEC], ('Lier', 'Grote Markt, Lier'),
   ['Breakfast included, and guests call it exceptional', 'Black beams and teal chairs under the roof', 'In the middle of pretty Lier'],
   ['Parking has an extra charge we could not confirm, so €15 a night is our estimate', 'Check-in ends at 19:00', 'One night\'s cost to cancel'],
   'A beamed attic king room in one of the prettiest small towns in Flanders, with breakfast included.', 'A beamed attic room in the middle of pretty Lier', (8, 8, 1, 8.5, 8), incl=BF, cancel="Costs the first night to cancel", park=15,
   tags=['town', 'beams', 'breakfast included', 'walk to dinner'], size=32, parking='Private parking, estimated at €15 a night', cin='14:00-19:00')
go(A, 'b-inn-lier', 'best-western-zimmer', 'B-INN Lier', 'Comfort Double Room', 'Lier, 17 km from Antwerp', 'Modern town hotel', 'hidden-gems', 'Double bed', [LIE, ANT, MEC], ('Lier', 'Grote Markt, Lier'),
   ['Breakfast and parking included', 'Free cancellation before 30 December', 'Crisp rooms with clockwork murals'],
   ['A straightforward hotel, not a hideaway', 'Slightly below the guest score you asked for', 'No spa'],
   'Clean white rooms with rust-red throws and a clockwork mural, a nod to Lier\'s famous clock tower. Easy and good value.', 'Easy and good value, with breakfast and parking', (7.5, 6.5, 1, 8, 7.5), incl=BF, cancel='Free cancellation before 30 December',
   tags=['town', 'modern', 'breakfast included', 'free parking'], size=28, parking='Free parking at the hotel', cin='14:00-23:00')

if __name__ == '__main__':
    L.build()
    for ws in CITY:
        f = os.path.join(HERE, '..', 'properties', ws + '.json')
        X = json.load(open(f))
        for x in X['properties'] if isinstance(X, dict) else X: x['price']['parkingFee'], x['nye']['fireworks']['source'] = EXTRA[x['id']]
        json.dump(X, open(f, 'w'), ensure_ascii=False, indent=1)
