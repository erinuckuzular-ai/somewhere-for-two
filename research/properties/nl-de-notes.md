# nl-de research notes (Netherlands and western Germany)

Researched 28 Dec 2026 for 31 Dec 2026 to 2 Jan 2027, 2 adults. Output: `nl-de.json` (8 verified, 1 unconfirmed alternate).

## Headline

The patch is close to sold out inside the budget. What is left is good-value, characterful B&B and suite stock, not hot-tub cabins or fireside cottages. Nothing in Zeeland or west Brabant at 8.5+ offered a private hot tub, a wood-burner or a standalone cabin for these dates under the ceilings. The one building with real wow (KerkHotel Biervliet) is over budget; the one stay with private-use wellness (B&B Petit Chateau) is homely and dated. South Limburg and all of Germany fail the drive limit.

## Picks and drive from Calais ferry port (50.966, 1.862), drive.py free-flow

| Pick | Total | Drive | Within 2 h 45? | Notes |
|---|---|---|---|---|
| KerkHotel Biervliet | GBP 406 | 164.7 km, 125 min | yes | STRETCH; room only; check-in ends 19:00 |
| B&B Petit Chateau, Biervliet | GBP 283 | 164.3 km, 125 min | yes | breakfast in; private-use jacuzzi and sauna at extra charge |
| Hotel Philippe Suites, Philippine | GBP 279 | 166.1 km, 128 min | yes | room only; self check-in; parking not stated |
| Chezsurmer B&B, Kloetinge | GBP 185 | 207.8 km, 161 min | yes (just) | Airbnb; coordinates approximate (village centre) |
| Granny's B&B, Kapelle | GBP 234 | 211.1 km, 162 min | yes (just) | GBP 211 for signed-in Genius members |
| DownTown46, Bergen op Zoom | GBP 209 | 232.4 km, 169 min | NO, 4 min over | street parking only |
| 't Voske, Zundert | GBP 289 | 254.2 km, 175 min | NO | STRETCH (250-380 km band, ceiling about GBP 270); breakfast in |
| 'The Canon', Zierikzee | GBP 159 | 225.9 km, 178 min | NO | Airbnb; parking not on site as far as established |
| Axelse Hof, Axel (alternate) | EUR 320 | 174.3 km, 131 min to Axel | yes | UNCONFIRMED: price from dated search card only |

After the coordinator's ferry update (ceilings about GBP 330 within 120 km, GBP 300 for 120-250 km; cap about 2 h 45 from the ferry port) I rebalanced towards Zeeuws-Vlaanderen and added the three Biervliet/Philippine picks. Three earlier picks are now beyond the cap and are tagged `beyond-drive-limit` with the fact stated first in drawbacks; the lead should use at most one. Nothing on this patch is within 120 km of Calais (Sluis is 137 km).

All eight verified picks were re-seen on their own dated listing page (not a search result) between 16:37 and 16:49 UTC on 28 Dec showing a bookable price for exactly 31 Dec to 2 Jan. Both Airbnb picks showed a total and a Reserve button with no "dates not available" message.

## Prices

- All verified prices were shown in GBP by Booking.com and Airbnb. Booking properties here price in EUR underneath, so GBP figures can move a little. The alternate is in EUR.
- Booking totals include taxes and charges, so `touristTax` is 0 with a note. Airbnb tourist tax is unknown (null).
- Granny's B&B: I recorded the public price (GBP 234), not the bk.py total (GBP 210.82), because the lower figure is a signed-in Genius members-only price. Noted in `price.notes`.
- Parking cost is null where not established (Philippe Suites, DownTown46, The Canon).
- No compulsory New Year dinner or package was seen on any pick.

## Fireworks and New Year

- Dutch national consumer fireworks ban (Wet veilige jaarwisseling) took effect 1 Aug 2026; 2026/27 is the first New Year under it. F1 novelties (sparklers) remain legal; professional shows remain possible. Source: rijksoverheid.nl (links in the JSON).
- Zeeland: the 13 municipalities jointly decided to grant no exemptions to associations (Veere a strict partial exception). Source: Binnenlands Bestuur/ANP, 15 Jul 2026. I found no organised public display for 31 Dec 2026 in Vlissingen, Middelburg, Goes, Zierikzee, Terneuzen, Sluis or Hulst. Zeeland picks are `restricted`.
- Confirmed: Ghent, Portus Ganda, 31 Dec 2026 from 23:00 (stad.gent). 38 min from Philippine, 44-45 min from Biervliet, 66 min from Kloetinge.
- Possible, not confirmed for this year: Antwerp's Scheldt fireworks (38 min from Bergen op Zoom, 41 min from Zundert). No show found for Bergen op Zoom, Breda or Knokke-Heist.
- Restaurants: I could not confirm any restaurant open on 31 Dec for any pick; every `nyeStatus` is `unconfirmed`. Auberge des Moules (Philippine) normally opens Friday to Sunday and 31 Dec is a Thursday. Restaurant 1397 (Bergen op Zoom) closed over New Year last year. Dinner must be arranged by phone before booking any of these.

## Searched

- Booking.com via the Apify scraper (Zeeland, Zeeland hot-tub filter, Zeeland mid-price, Sluis, Zuid-Limburg, Valkenburg, Monschau, plus single-property runs) and free dated searches in Chrome: Zeeland, Walcheren, Zeeuws-Vlaanderen, Schouwen-Duiveland, Goeree-Overflakkee, Willemstad, Hulst, west and central Brabant, South Limburg, Aachen, Eifel.
- Airbnb via the Apify scraper (Zeeland, Sluis, Veere) and Chrome, then each candidate's own dated page.
- Natuurhuisje.nl dated searches for Zeeland, Noord-Brabant and Limburg (the site shows exact-date and alternative-date cards mixed; only exact-date cards were considered).
- bedandbreakfast.nl used for room detail on one property only.
- Roughly 190 listings scanned, about 30 opened.

## Rejected or not used, and why

Verified available but left out:
- Mondragon, Zierikzee (Booking 9.1/1,281): Standard Double GBP 385 public, GBP 347 Genius, breakfast in, paid garage. Third stretch pick and 178 min from the port. A solid harbour hotel if the lead wants a reserve.
- Privé B&B Motorsailer Rataplan, Kamperland (9.3/45, GBP 218): a whole moored motor-sailer. Dropped: cramped on-board bathroom (reviews point to the dock toilets), short berths, diesel heating on a boat in winter, and 176 min from the port. Claim released.
- ChezTa10, Graauw (Airbnb 4.89/94, GBP 250, 150 min): available, rejected for kitsch decor and a divan bed.
- Guest suite De Eekhoorn, Rucphen (Airbnb 4.81/74, GBP 249): available, ordinary, 184 min.
- Gästehaus Kuck, Monschau (9.5/303, GBP 331): available, but 252 min from the old terminal start point and over budget. Not exceptional enough.

Failed the brief:
- Twin beds only: Hotel Sanders de Paauw, Sluis (lake-view room, GBP 323 member price; the one double-bed room was GBP 435 member price, GBP 615 public); Logement de Spaerpot, Middelburg; Hotel Rooms, Breskens; Hotel bij Boone; Waterstate, Goes.
- Bathroom outside the unit or shared: Natuurhuisje 71270 pipowagen, Wolphaartsdijk; 54403 pods, Terheijden; Villa Westerduin; Boertel de Meander.
- Below 8.5 or too few reviews: Badhotel Renesse (8.2), Roosevelt (8.3), Residentie d'Ouwe Kercke (8.1), Hotel Hulst (8.1), Het Kantoor, Philippine (6 reviews), several unreviewed natuurhuisjes.
- Over budget: De Vier Patriciërs, Middelburg (GBP 432 Genius); B&B DownUnder, Vlissingen (GBP 379); Boutique Hotel Copper & Co, Middelburg (GBP 322, 8.9, noise complaints).
- Not romantic or generic: Budget Hotel Le Beau Rivage, Middelburg (9.3, GBP 255, small double); Hotel St Joris, Middelburg (8.7); Vakantiechalet Jonagold (holiday-park chalet).
- Too far, and over the ceiling: all of South Limburg (Maastricht 219 min, Valkenburg 225, Wahlwiller 241 from the old terminal start) including Boutique B&B de Maaskei, Geulle (9.7, GBP 361, hot tub shown as temporarily closed), De Oude Dorpsslagerij, Nuth, and Eigenheimer, Simpelveld; Eifel and Aachen (Monschau 252 min). East Brabant natuurhuisjes likewise.

## Shortfall against the target

- Target was 7 verified plus up to 3 unverified. Delivered 8 verified and 1 unverified, but only 5 of the 8 are within the revised drive cap.
- No woodland cabin, hot-tub retreat, lakeside, chateau or mountain-chalet category is represented. Categories covered: architectural-unusual (1), village-retreats (5), hidden-gems (1), countryside-cottages (1, plus the alternate).
- Wellness is weak across the board: only Petit Chateau has any, and its price and New Year availability are unconfirmed.

## Things the lead should double-check before recommending

- KerkHotel and Petit Chateau need an arrival time and close check-in at 19:00 and 20:00. 't Voske closes at 20:00. Calais is an hour ahead: a 13:30 UK sailing lands about 16:15 local and reaches Biervliet around 18:30 allowing for winter driving, so any later ferry misses KerkHotel's 19:00 cut-off.
- Petit Chateau: confirm the Deluxe Double Room with Shower has its toilet and shower inside the room (two other rooms use a bathroom across the landing), and the price and slot for the wellness room.
- Petit Chateau and DownTown46 take payment by bank transfer before arrival.
- Free cancellation still open at the time of checking: Petit Chateau and Philippe Suites (both until the end of 29 Dec).

## Apify spend

About 63 Booking items and 46 Airbnb items across about a dozen runs, plus one Airbnb run that returned a 502 and may have charged. Estimated total USD 0.35 to 0.45 of the USD 2.00 budget. Firecrawl not used.

## Files touched outside my own

- `research/properties/_claimed.txt`: appended my claim lines and one release line (Rataplan).
- `research/raw/`: added `bk_nlde_*.json` scraper dumps.
