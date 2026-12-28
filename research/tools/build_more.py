#!/usr/bin/env python3
"""Second search, 28 December 2026: Airbnb, Booking.com and Vrbo pages read for 31 Dec 2026 - 2 Jan 2027, 2 adults.
Writes research/properties/more-{uk,france,belgium}.json using the helpers in build_lead.py.
Photo lists and prices come from research/tools/more-facts.json, saved from the listings themselves."""
import json, os
import build_lead as L

L.P.clear()
F = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'more-facts.json')))
T = '2026-12-28T20:10:00Z'
FR_FW = 'No confirmed display. Many French towns ban private fireworks over New Year. Do not bring any.'
V = lambda town, q=None: (f'{town} restaurants', q or town, "Reserve a New Year's Eve table before you travel.")
OPEN = 'Check holiday opening.'

AREA = {
 'arras': ([('Arras squares and belfry', 'Place des Héros, Arras', 'historic', 'Two gabled Flemish-baroque squares, lit up after dark.'),
            ('Vimy Ridge memorial', 'Mémorial national du Canada à Vimy', 'historic', 'Preserved trenches and a hilltop monument.'),
            ('Louvre-Lens', 'Louvre-Lens, Lens', 'museum', 'The Louvre in a glass pavilion. ' + OPEN)], [V('Arras', 'Grand Place, Arras')],
           'Dinner under the gables in Arras, then champagne back at yours.'),
 'amiens': ([('Amiens Cathedral', 'Cathédrale Notre-Dame, Amiens', 'historic', "France's largest Gothic cathedral."),
             ('Saint-Leu quarter', 'Quai Bélu, Amiens', 'town', 'Canalside houses, bars and restaurants.'),
             ('Les Hortillonnages', 'Hortillonnages, Amiens', 'nature', 'Floating gardens between the canals. Boat trips stop in winter; the towpath stays open.')], [V('Saint-Leu, Amiens', 'Quai Bélu, Amiens')],
            'Dinner by the canals in Saint-Leu, a look at the cathedral at night, then champagne back at yours.'),
 'lille': ([('Vieux-Lille', 'Vieux-Lille, Lille', 'town', 'Cobbles, bakeries and late bars. Central Lille needs a Crit\'Air sticker on restricted days, so park outside and take the metro.'),
            ('La Piscine, Roubaix', 'La Piscine, Roubaix', 'museum', 'Art museum in an art deco swimming pool. ' + OPEN),
            ('Villa Cavrois', 'Villa Cavrois, Croix', 'historic', 'Modernist mansion from 1932. ' + OPEN)], [V('Lille', 'Grand Place, Lille')],
           'Dinner in Lille or something good from the market, then midnight somewhere quieter.'),
 'bethune': ([('Béthune Grand-Place', 'Grand Place, Béthune', 'town', 'Art deco square around a medieval belfry.'),
              ('Louvre-Lens', 'Louvre-Lens, Lens', 'museum', 'The Louvre in a glass pavilion. ' + OPEN),
              ('Arras squares', 'Place des Héros, Arras', 'historic', 'Two gabled Flemish-baroque squares.')], [V('Béthune', 'Grand Place, Béthune')],
             'Dinner on the Grand-Place, then home for midnight.'),
 'stomer': ([('Saint-Omer old town', 'Place Foch, Saint-Omer', 'town', 'Cathedral, cafés and tall townhouses.'),
             ('Audomarois marshes', 'Maison du Marais, Saint-Martin-lez-Tatinghem', 'nature', 'Canals and market gardens just outside town.'),
             ('Cassel', 'Cassel, Nord', 'village', 'Hilltop Flemish village with taverns.')], [V('Saint-Omer', 'Place Foch, Saint-Omer')],
            'Walk to dinner in the old town and back again for midnight.'),
 'opale': ([('Le Touquet beach', 'Le Touquet-Paris-Plage', 'coast', 'A huge sandy beach and a smart little resort behind it.'),
            ('Montreuil-sur-Mer', 'Montreuil-sur-Mer', 'historic', 'Ramparts, cobbled lanes and good restaurants.'),
            ('Boulogne old town', 'Boulogne-sur-Mer', 'town', 'Walled upper town above the harbour.')], [V('Le Touquet', 'Le Touquet-Paris-Plage')],
           'Dinner in Le Touquet or Montreuil, then a beach walk on New Year\'s morning.'),
 'somme': ([('Historial, Péronne', 'Historial de la Grande Guerre, Péronne', 'museum', 'First World War museum in a château. ' + OPEN),
            ('Thiepval memorial', 'Thiepval Memorial', 'historic', 'Monument above the Somme battlefields.'),
            ('Arras squares', 'Place des Héros, Arras', 'historic', 'Two gabled squares full of restaurants.')], [V('Péronne', 'Péronne, Somme')],
           'Cook in, open the champagne and hear nothing but the countryside.'),
 'picardy': ([('Gerberoy', 'Gerberoy, Oise', 'village', 'Tiny half-timbered village, one of the prettiest in France.'),
              ('Beauvais Cathedral', 'Cathédrale Saint-Pierre, Beauvais', 'historic', 'The tallest Gothic choir ever built.'),
              ('Lyons-la-Forêt', 'Lyons-la-Forêt', 'village', 'Timbered market village inside a beech forest.')], [V('Beauvais')],
             'A quiet dinner, then champagne with nobody else around.'),
 'normandy': ([('Veules-les-Roses', 'Veules-les-Roses', 'coast', 'Thatched mills on a tiny river that runs to the sea.'),
               ('Dieppe seafront', 'Dieppe', 'coast', 'Harbour town with seafood and a long shingle beach.'),
               ('Varengeville church', 'Varengeville-sur-Mer', 'coast', 'Clifftop church with Braque windows.')], [V('Dieppe')],
              'Seafood in Dieppe, then the cliffs on New Year\'s morning.'),
 'stquentin': ([('Saint-Quentin centre', "Place de l'Hôtel de Ville, Saint-Quentin, Aisne", 'town', 'Art deco streets and a flamboyant Gothic town hall.'),
                ('Riqueval canal tunnel', 'Riqueval, Bellicourt', 'historic', 'Canal bridge and tunnel from Napoleon\'s time.'),
                ('Péronne', 'Péronne, Somme', 'town', 'Ramparts and lakes on the Somme.')], [V('Saint-Quentin', "Place de l'Hôtel de Ville, Saint-Quentin, Aisne")],
               'Dinner in the art deco centre, a short walk or drive home.'),
 'ypres': ([('Menin Gate', 'Menin Gate, Ypres', 'historic', 'The Last Post sounds here every evening at 20:00.'),
            ('Ypres Grote Markt', 'Grote Markt, Ieper', 'town', 'Rebuilt medieval Cloth Hall, cafés and chocolate shops.'),
            ('Kemmelberg', 'Kemmelberg', 'nature', 'Wooded hill with views across Flanders.')], [V('Ypres', 'Grote Markt, Ieper')],
           'The Last Post at eight, dinner on the Grote Markt, then champagne.'),
 'flemish': ([('Oudenaarde', 'Oudenaarde', 'town', 'Gothic town hall and the Tour of Flanders museum.'),
              ('Muziekbos', 'Muziekbos, Ronse', 'nature', 'Beech woods on the hills above Ronse.'),
              ('Geraardsbergen', 'Geraardsbergen', 'town', 'Steep cobbles, a famous climb and almond tarts.')], [V('Oudenaarde')],
             'Dinner nearby, then a quiet midnight in the hills.'),
 'roeselare': ([('Bruges', 'Markt, Brugge', 'town', 'Canals, cobbles and Christmas lights.'),
                ('Kortrijk', 'Grote Markt, Kortrijk', 'town', 'Medieval towers and a good restaurant scene.'),
                ('Ypres', 'Grote Markt, Ieper', 'historic', 'The Last Post at the Menin Gate, 20:00 every evening.')], [V('Roeselare')],
               'Sauna first, dinner in town, then midnight in your room.'),
}
N = lambda *a: [tuple(x.split('|')) for x in a]
UK = {
 'cambridge': (N('Cambridge colleges|King\'s College, Cambridge|historic|Walk the Backs in winter light.', 'Ely Cathedral|Ely Cathedral|historic|Huge Norman cathedral above the fens.', 'Wicken Fen|Wicken Fen|nature|Boardwalks and big skies.'), 'Cambridge'),
 'ilfracombe': (N('Ilfracombe harbour|Ilfracombe|coast|Harbour, galleries and Damien Hirst\'s Verity.', 'Woolacombe beach|Woolacombe|coast|Three miles of sand.', 'Lynmouth|Lynmouth|coast|Cliff railway and wooded gorges.'), 'Ilfracombe'),
 'cheddar': (N('Cheddar Gorge|Cheddar Gorge|nature|England\'s largest gorge.', 'Wells Cathedral|Wells Cathedral|historic|England\'s smallest city, with a moated palace.', 'Glastonbury Tor|Glastonbury Tor|nature|Climb it on New Year\'s morning.'), 'Wells, Somerset'),
 'midsussex': (N('Nymans|Nymans, Handcross|nature|National Trust garden and ruins.', 'Ditchling Beacon|Ditchling Beacon|nature|High point of the South Downs.', 'Brighton|Brighton Palace Pier|town|Lanes, sea and restaurants.'), 'Cuckfield, West Sussex'),
 'petworth': (N('Petworth|Petworth|town|Antique shops around a grand house.', 'Arundel Castle|Arundel|historic|Hilltop castle town. The castle itself closes in winter.', 'Black Down|Black Down, Haslemere|nature|Highest point in the South Downs National Park.'), 'Petworth'),
 'bedford': (N('Shuttleworth|Shuttleworth, Old Warden|historic|Historic aircraft and a Swiss-style garden.', 'The Lodge nature reserve|RSPB The Lodge, Sandy|nature|Heath and woodland walks.', 'Cambridge|King\'s College, Cambridge|town|Colleges and good restaurants.'), 'Bedford'),
 'chichester': (N('West Wittering beach|West Wittering|coast|Wide sand and dunes, best in winter.', 'Chichester|Chichester Cathedral|town|Cathedral city with plenty of dinner options.', 'Bosham|Bosham, West Sussex|village|Waterside village on Chichester Harbour.'), 'Chichester'),
 'alton': (N('Jane Austen\'s House|Jane Austen\'s House, Chawton|historic|Where she wrote her novels. Check holiday opening.', 'Winchester|Winchester Cathedral|town|Cathedral city with Christmas lights.', 'Selborne|Selborne|nature|Zigzag path up to beech woods.'), 'Alton, Hampshire'),
 'ndevon': (N('Exmoor|Simonsbath|nature|High moor and dark skies.', 'Saunton Sands|Saunton Sands|coast|Long beach backed by dunes.', 'Barnstaple|Barnstaple|town|Market town with a covered pannier market.'), 'Barnstaple'),
 'bury': (N('Abbey Gardens|Abbey Gardens, Bury St Edmunds|historic|Abbey ruins beside the cathedral.', 'Lavenham|Lavenham|village|Crooked timbered houses.', 'Ickworth|Ickworth House|historic|Italianate rotunda and parkland.'), 'Bury St Edmunds'),
 'steyning': (N('Bramber Castle|Bramber Castle|historic|Norman ruin a short walk away.', 'Devil\'s Dyke|Devil\'s Dyke, West Sussex|nature|Deep dry valley with sea views.', 'Brighton|Brighton Palace Pier|town|Lanes, sea and restaurants.'), 'Steyning'),
 'reading': (N('Kennet and Avon Canal|Aldermaston Wharf|nature|Towpath walks from the wharf.', 'Basildon Park|Basildon Park|historic|Palladian house and parkland. Check holiday opening.', 'Highclere Castle|Highclere Castle|historic|The real Downton Abbey. Check holiday opening.'), 'Theale'),
 'thaxted': (N('Thaxted|Thaxted|village|Windmill, almshouses and a medieval guildhall.', 'Saffron Walden|Saffron Walden|town|Timbered market town.', 'Audley End|Audley End House|historic|Jacobean mansion. Check holiday opening.'), 'Saffron Walden'),
 'sevenoaks': (N('Knole Park|Knole, Sevenoaks|historic|Deer park around a vast house.', 'Ightham Mote|Ightham Mote|historic|Moated medieval manor.', 'Chartwell|Chartwell|historic|Churchill\'s home and gardens.'), 'Sevenoaks'),
 'winchester': (N('Winchester|Winchester Cathedral|town|Cathedral city with Christmas lights.', 'Lyndhurst, New Forest|Lyndhurst|nature|Ponies, heath and old woodland.', 'Bishop\'s Waltham Palace|Bishop\'s Waltham|historic|Ruined medieval palace.'), 'Winchester'),
 'chew': (N('Chew Valley Lake|Chew Valley Lake|nature|Lakeside paths and wildfowl.', 'Wells Cathedral|Wells Cathedral|historic|England\'s smallest city.', 'Bath|Bath Abbey|town|Georgian streets and the thermal spa.'), 'Wells, Somerset'),
 'tamar': (N('Cotehele|Cotehele|historic|Tudor house above the river. Check holiday opening.', 'Tavistock|Tavistock|town|Market town on the edge of Dartmoor.', 'Burrator Reservoir|Burrator Reservoir|nature|Woods and moorland around the water.'), 'Tavistock'),
 'dartmouth': (N('Dartmouth|Dartmouth, Devon|town|Harbour town below wooded hills.', 'Blackpool Sands|Blackpool Sands, Devon|coast|Sheltered cove between pines.', 'Slapton Ley|Slapton Ley|nature|Freshwater lake beside the sea.'), 'Dartmouth, Devon'),
 'weymouth': (N('Weymouth harbour|Weymouth|coast|Georgian harbour and a long beach.', 'Portland Bill|Portland Bill|coast|Lighthouse at the end of the island.', 'Durdle Door|Durdle Door|coast|The arch on the Jurassic Coast.'), 'Weymouth'),
 'torbay': (N('Totnes|Totnes|town|Independent shops and a hilltop castle.', 'Haytor|Haytor|nature|Granite tor with views to the sea.', 'Cockington|Cockington, Torquay|village|Thatched village in a wooded valley.'), 'Totnes'),
 'broads': (N('Hickling Broad|Hickling Broad|nature|A three-minute walk away, according to the owners.', 'Horsey Gap seals|Horsey Gap|coast|Grey seals and pups on the beach in midwinter.', 'Norwich|Norwich Cathedral|town|Medieval lanes and a cathedral.'), 'Hickling, Norfolk'),
 'lancing': (N('Worthing|Worthing Pier|coast|Pier and a growing food scene.', 'Devil\'s Dyke|Devil\'s Dyke, West Sussex|nature|Deep dry valley with sea views.', 'Brighton|Brighton Palace Pier|town|Lanes, sea and restaurants.'), 'Worthing'),
 'bath': (N('Dyrham Park|Dyrham Park|historic|Deer park next door. Check holiday opening.', 'Bath|Bath Abbey|town|Georgian streets and the thermal spa.', 'Castle Combe|Castle Combe|village|Honey-stone village.'), 'Bath'),
 'dorchester': (N('Cerne Abbas|Cerne Abbas|village|Chalk giant and old pubs.', 'Maiden Castle|Maiden Castle, Dorset|historic|Vast Iron Age hill fort.', 'West Bay|West Bay, Dorset|coast|Golden cliffs from Broadchurch.'), 'Dorchester, Dorset'),
}


def go(ws, i, key, name, unit, region, loc, typ, cat, area, bed, why, draw, text, line, sc, **k):
    f = F[key]
    cc = {'more-uk': 'GB', 'more-france': 'FR', 'more-belgium': 'BE'}[ws]
    if cc == 'GB':
        near, town = UK[area]
        rest = [V(town)]
        nye = k.pop('nye', f'Cook in or book a table in {town.split(",")[0]}, then champagne back at yours.')
        fw = ('unverified', 'No confirmed public display nearby. ' + L.ENG_FW)
    else:
        near, rest, nye = AREA[area]
        nye = k.pop('nye', nye)
        fw = ('unverified', FR_FW if cc == 'FR' else 'No confirmed display. ' + L.BE_FW)
    plat = f['platform']
    url = {'Airbnb': lambda: L.ab(key), 'Booking.com': lambda: L.bk(key),
           'Vrbo': lambda: f'https://www.vrbo.com/en-gb/{key}?chkin=2026-12-31&chkout=2027-01-02&adults=2'}[plat]()
    clean = url.split('?')[0]
    imgs = [{'url': u, 'credit': f'{name} via {plat}', 'sourceUrl': clean} for u in f['pics']]
    if f.get('linen'): draw = draw + ['Towels and bed linen are not listed as included, so ask the host']
    score = (f['score'], 5 if plat == 'Airbnb' else 10, f['count'], plat)
    n = f' from {f["count"]} reviews' if f['count'] else ''
    well = k.pop('well', {})
    if k.get('fire'): well = dict(well, fireplace=k.pop('fire'))
    well.setdefault('notes', 'No spa facilities.' if not (well.get('hotTub') or well.get('sauna')) else None)
    L.add(ws, id=i, name=name, unit=unit, country=cc, region=region, locality=loc, lat=f['lat'], lng=f['lng'],
          type=typ, cat=cat, tags=k.pop('tags'), distinctive=line, summary=text, why=why + [f'{plat} score {f["score"]}{n}'], draw=draw,
          platform=plat, url=url, price=f['price'], incl=k.pop('incl', f'{plat} total for the stay, including fees'),
          cancel=k.pop('cancel', 'Check the cancellation terms before you pay'), left=None, t=T,
          ev=f'{plat} showed £{f["price"]} in total for 31 December to 2 January, two adults.', rev=score, bed=bed,
          bath=k.pop('bath', 'Private bathroom'), tub=k.pop('tub', None), shower=k.pop('shower', 'Shower'),
          heat=k.pop('heat', 'Heating'), kitchen=k.pop('kitchen', 'Kitchen'), size=k.pop('size', None),
          parking=k.pop('parking', 'Free parking on site'), privacy=k.pop('privacy', 'Entire place'), well=well,
          cin=k.pop('cin', 'Not stated'), cout='Not stated', imgs=imgs, near=near, rest=rest, nye=nye, fw=fw,
          sc=dict(zip(('quality', 'romance', 'wellness', 'area', 'nye'), sc)))


exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'more_places.py')).read())
if __name__ == '__main__':
    L.build()
