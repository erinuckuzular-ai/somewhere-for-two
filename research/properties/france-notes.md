# France workstream notes

Researched Mon 28 Dec 2026, about 15:30–16:50 UTC, for 31 Dec 2026 – 2 Jan 2027, two adults.

## What is in france.json

12 properties, all `verified` on their own dated booking page. 11 are inside the ferry-based drive cap (2 h 45 free-flow from Calais port); 1 is the flagged "beyond the limit" extra. No unverified alternates. Sorted nearest first.

Drive times are free-flow from Calais ferry port (50.966,1.862) via `drive.py`. They are also written into each entry's `whyGo` or `drawbacks`.

| Property | Town | From Calais port | Total | Checked (UTC) |
|---|---|---|---|---|
| Château de Saint-Pierre-Brouck | Saint-Pierre-Brouck | 0 h 34, 37 km | EUR 261 | 16:34 |
| La Coulonnière | Wismes | 0 h 40, 50 km | EUR 301 | 16:34 |
| Au Coin de Paradis | Samer | 0 h 48, 58 km | EUR 216 | 16:34 |
| Paardenhof Guesthouse | Esquelbecq | 0 h 49, 59 km | EUR 205 | 16:34 |
| Le Clos | Hucqueliers | 1 h 00, 68 km | EUR 196 | 16:34 |
| Relais de La Baie | Millencourt-en-Ponthieu | 1 h 29, 120 km | GBP 143.87 | 16:33 |
| La Demeure N°5 | Cambrai | 1 h 36, 150 km | EUR 295 | 16:34 |
| Suite Terracotta | Wargnies-le-Grand | 1 h 58, 188 km | EUR 308 | 16:34 |
| L'Hostellerie du Château | Mesnil-Saint-Nicaise | 1 h 59, 179 km | EUR 263 | 16:34 |
| Maison Elincourt & Spa (Emily room) | Élincourt-Sainte-Marguerite | 2 h 19, 214 km | GBP 256 | 16:37 |
| Le Clos Saint Joseph | Yvetot | 2 h 29, 229 km | EUR 217 | 16:34 |
| VILLA.H Garden (beyond the limit) | Cramant | 3 h 17, 305 km | EUR 208 | 16:41 |

Against the revised ceilings (about £330 up to 120 km, about £300 for 120–250 km) nothing is a stretch, so `stretch` is false throughout. The dearest in GBP terms are Suite Terracotta (about £258), Maison Elincourt (£256), La Coulonnière (about £252) and La Demeure N°5 (about £247). EUR to GBP figures use Booking's own GBP display of the same rate.

## How availability and price were verified

- Booking.com: each property's own page was loaded for the exact dates with EUR selected, and the room table read (room, price "includes taxes and charges", conditions, units left). The same units also came back in one Apify detail pull a few minutes earlier.
- Airbnb: each listing's own page was opened with the dates in the URL and the booking panel read for a total and a Reserve button (Relais de La Baie £144; Maison Elincourt, Emily room, £256).
- No booking, enquiry, sign-in or form submission was made.

## Things the lead should know

- Spa access is the weak point. No private hot tub inside budget was left for these dates. The four wellness picks all need a question to the host: Relais de La Baie (private sauna and balneo by the hour, price not listed), Maison Elincourt (one private spa hour a day, included), Le Clos Saint Joseph and L'Hostellerie du Château (shared, extra charge). `openOverNewYear` is `unconfirmed` for all.
- No compulsory réveillon dinner appeared on any booking page. None of these is a hotel with a gala night.
- Restaurants: names come from general knowledge of the area, not from a check of 31 December opening. Every `nyeStatus` is `unconfirmed`. Dinner on the 31st needs booking by phone for all the B&B picks.
- Fireworks: no public 31 December display found for Le Touquet, Berck, Amiens or the other areas. Reims had announced none as of 19 Nov (evous.fr). All recorded as `none-known`.
- Tourist tax: Booking totals already include it, so `touristTax` is 0 with a note. Airbnb Relais de La Baie shows £4.97 taxes.
- Coordinates are approximate for the two Airbnb listings (Airbnb hides the address).
- VILLA.H Garden: the jacuzzi is only evidenced by guest reviews, and the bed is listed as "2 extra-large double beds". Both need asking.
- La Demeure N°5 and Paardenhof lose free cancellation on 29 December. La Demeure N°5 has free street parking in front, not private parking.
- Units left: one each for most picks, so prices and availability may go quickly.
- La Demeure N°5 has only one generic restaurant entry ("restaurants in Cambrai centre"): I did not name places I could not source.

## Regions and platforms searched

- Booking.com (live searches for the dates, with review 9+ and price filters, plus hot-tub and guesthouse filters): Nord-Pas-de-Calais, Opal Coast, Picardy, Somme Bay, Oise, Aisne, Seine-Maritime, Upper Normandy, Normandy, Champagne, Ardennes.
- Airbnb: Apify pulls for Montreuil-sur-Mer and Saint-Valery-sur-Somme; hot-tub map searches over the Pas-de-Calais and Somme coast, Somme–Oise–Aisne, Seine-Maritime and Champagne–Ardennes.
- Gîtes de France: the search page showed a Cloudflare verification check, which I did not try to get past. Not searched.
- Abritel/Vrbo: not searched.

Roughly 250 candidates scanned, 38 shortlisted and pulled in detail, 14 checked live on their own page.

## Rejected and why

- Hot tub closed for winter: Maison Grandsire (Saint-Léonard), Le Refuge des Voyageurs (Ressons-sur-Matz).
- Sister gîte with the private spa, Ô Rendez-vous de la Baie: no availability on Booking for the dates.
- Tacky or thinly reviewed "love room" listings: Villa M77, Ela Loveroomspa, Laia Spa, Virtuel Spa.
- Chain spa hotels (Best Western, Kyriad, Novotel, Hyatt, MGallery): excluded by the brief.
- Too far: Gîte des Viviers (Manre, 3 h 41), Les volets bleus (Cierges), Le Clos Joli (Haybes), Le nid douillet (Chaumuzy). Les Dames-Jeannes (Chavot-Courcourt, EUR 198, verified) dropped after the ferry change, since only one beyond-limit extra is allowed.
- Wrong unit: Château de Penin (twin beds only), roulottes and tents, city flats.
- Ordinary for the money or awkward: Les Béthunoises (public parking, extras charged), Country Inn barn at Morsain, Le Moulin des Roses (8.8, small room), La Fontainoise (hot tub extra, plain).
- Verified but not included, usable as reserves: L'Har & Lam, Leuilly-sous-Coucy (EUR 228, 9.9/42); Les Glycines de Monchy (EUR 323, 9.7/248).

## Shortfall

Target met on count (11 inside the cap, plus one flagged extra). The shortfall is in kind: no private hot tub, no cabin and no log-fire cottage was bookable in this patch at these prices. The strongest picks are characterful B&B rooms and two self-contained gîtes.

## Apify spend

About US$0.41 of the US$2.00 budget: Airbnb 2 runs (77 items, about $0.15), Booking search runs (25 items, about $0.10), Booking detail run (38 items, about $0.15).
