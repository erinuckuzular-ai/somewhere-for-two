# uk-north research notes

Researcher: uk-north. Dates 31 Dec 2026 to 2 Jan 2027, 2 adults. Final availability check: 2026-12-28 about 16:46 UTC, each property's own dated Booking.com page.

## Result against target

- Target: 7 verified plus up to 3 unverified alternates.
- Written: **8 verified**, **0 unverified alternates**.
- One stretch property (The Fleece Inn, £412). All others are under the £390 ceiling for 200 to 300 miles.
- Shortfall in kind, not number: this patch produced **no private hot tub, no spa hotel, no lakeside lodge and no fell-view cabin** that was both available and inside budget. What is left three days before New Year is very good B&Bs, inns and one small cottage. The picks are honest about that in their wellness scores (3.5 to 6).

## Verified picks (price for 2 nights, free-flow drive from Islington)

| Property | Unit | Total | Drive | Booking score |
|---|---|---|---|---|
| Green Grove Country House, Bell Busk (Malhamdale) | Executive Suite | £364 | 4 h 37, 226 mi | 9.8 (246) |
| Porters Coffee Shop and B&B, Helmsley | Deluxe Double Room with Bath | £300 | 4 h 34, 237 mi | 9.6 (140) |
| The Fleece Inn, Dolphinholme (stretch) | Double Room 6 | £412 | 4 h 31, 236 mi | 9.2 (436) |
| Englefield Guesthouse, Goathland | Deluxe Double (495 sq ft, spa bath) | £285 | 4 h 52, 249 mi | 9.8 (420) |
| The Wyvill Arms, Constable Burton | Double Room | £260 | 4 h 33, 237 mi | 9.5 (481) |
| Woodward Farm House, Appleton-le-Moors | Deluxe Double Room with Bath | £300 | 4 h 41, 239 mi | 9.6 (23) |
| Elm Tree Cottage, near Thirsk | Entire cottage | £375 | 4 h 15, 220 mi | 10 (16) |
| Corner Beech House, Grange-over-Sands | Deluxe Double Room | £276 | 5 h 05, 266 mi | 9.7 (190) |

Things the lead should weigh:

- **Low review counts**: Woodward Farm House (23) and Elm Tree Cottage (16). Both are flagged in drawbacks.
- **Corner Beech House** is 5 h 05 free-flow, just over the 5 h ideal, and is a plain (if excellent) B&B room. It is the weakest "worth the drive" case; it is included because it is the only Lakes-area stay that was available in budget.
- **Porters** has a 15:00 to 17:00 check-in window, awkward after a long drive on 31 Dec.
- **Wyvill Arms** and **Fleece Inn**: neither inn's New Year's Eve dinner arrangements could be confirmed. Booking.com shows no compulsory dinner, so `mandatoryExtras` is empty, but this was not confirmed with either inn. The Wyvill Arms website would not load (certificate error). The Fleece Inn (Dolphinholme) site says guests are welcome for New Year but publishes no details.
- **Wrong-pub trap**: a "New Year's Eve fancy dress party / ceilidh" that turns up in searches for the Fleece Inn is at the Fleece Inn in **Bretforton, Worcestershire** (thefleeceinn.co.uk), not Dolphinholme (fleeceinn.co.uk). It is not used.
- **Best New Year's Eve evidence**: Mallyan Spout Hotel, Goathland (900 m from Englefield) has a published House Party for 31 Dec 2026 at £99 per person for non-residents, with garden fireworks at 12:10 am, weather permitting. The Black Swan, Helmsley is listed on the Inn Collection Group's New Year's Eve 2026 page (set menu and live music from £40). Table or ticket availability was not checked for either.
- Coordinates for nearby places are town or site centres from general knowledge, routed with `drive.py`; property coordinates are from the Booking.com listings.
- Several rates had a fully refundable option that expires on 29 Dec 2026, so by the time anyone books, most of these will be non-refundable. The Fleece Inn is free to cancel until 30 Dec.

## Where and how I searched

Platforms: Booking.com (Apify actor plus live pages in Chrome), Airbnb (Apify actor plus live search pages in Chrome), one direct site (Inn at Whitewell).

Booking.com searches (all dated, 2 adults):

- Yorkshire Dales, score 9.0+ (25 results)
- North York Moors, score 9.0+ (35)
- Lake District, score 9.0+ (35)
- Lake District with hot tub filter, 8.5+ (8)
- North Yorkshire with hot tub filter, 8.5+ (2)
- Lancashire with hot tub filter (run made, results not used)
- Further live Chrome searches by place and price band: Cumbria, Eden Valley, Kirkby Lonsdale, Forest of Bowland, Helmsley, Whitby coast, Thirsk, Grange-over-Sands, plus spa and hot tub filters with cottage and lodge property types.

Airbnb: three Apify runs (Yorkshire Dales National Park, Helmsley, Kirkby Lonsdale; about 112 listings) and Chrome searches with hot tub and fireplace filters for the Dales, Cumbria, Lancashire, North Yorkshire, Hawes, Kirkby Lonsdale, Helmsley and Clitheroe.

Roughly **150 to 250 candidates scanned** in result lists (an estimate, not a count), about **30 looked at in detail** (dated page, room list, photos, review themes), 8 kept.

Northumberland: Alnwick is about 6 h free-flow, beyond the absolute limit. Nothing exceptional enough was found to justify it, so none is included.

## Market findings

- **Private hot tubs**: none available in budget anywhere in the patch. Booking's hot tub filter returned only hotels with shared spa pools: Rothay Garden (£549), Lakeside Hotel (£581), Beaumont Windermere (£521), North Lakes (8.3), Damson Dene (8.3), Stonecross Manor (8.2), Pine Lake resort, The Coppice Windermere (£390, 8.8, off-site leisure club). North Yorkshire returned two chain or roadside hotels.
- **Spa hotels with character**: all over the stretch cap or below the review floor for these dates.
- **Lake District 9.0+**: effectively sold out for New Year apart from west-coast towns that are too far.
- **Airbnb**: produced nothing usable. Dated searches were padded with urban listings and other-date results. Per the lead's warning, nothing from Airbnb is recorded as verified; no Airbnb listing reached the stage of an own-page check with a Reserve button.

## Rejected, and why

- **Inn at Whitewell** (direct): no rooms for the dates.
- **The New Inn, Yealand**: appeared in search data but its own dated page showed no rooms (sold out).
- **Plough Inn, Lupton**: price moved from £354 to £431 between search data and live page.
- **Beaumont Windermere**: £520.80 for a spa-bath room, over the stretch cap, spa is off site, 5 h 10+ drive.
- **Sawrey House, Near Sawrey**: was showing £408 for a 15 sq m Classic Double, 8.8, 5 h 20 drive. Small room, stretch price, non-refundable. Not good enough for a second stretch slot.
- **Simon's Seat View, Skyreholme**: was showing £320 for a one-bed apartment, 9.3 (44 reviews), in a lovely spot above Wharfedale, but an ordinary interior. Closest thing to an alternate; not re-checked at the end, so not written up.
- **The Hut in the Wood, Askrigg** (Airbnb): shower and WC are 100 m from the hut. Fails the bathroom rule.
- **Gorgeous Annex, Ampleforth** (Airbnb): ordinary annex, no fire, never verified on its own page.
- **Cavendish Court, Slingsby** and **The Gatehouse, Easingwold** (Airbnb): modern terraced house; no parking.
- **Waterside Cottage, Barton Hill** (£337): bland modern annex in the photos.
- **The Old Cart House, Salton** (£432): dated interiors, stretch price.
- **Marton Arms, Ingleton** (£370, 9.0): repeated shower complaints.
- **Holly Tree Glamping Cabins** (£320): glamping.
- **Pear Tree House, Pickering**: sofa bed in one unit, some bathrooms off the corridor.
- **Stilworth House, Helmsley**: firm-mattress comments, less distinctive than Porters.
- **Killerby Cottage Farm and The Grainary** (Scarborough side): less special for the distance.
- **Ravensworth Cottage** (£417 to £454): stretch price without stretch quality.
- **Black Bull Barn Apartment, Kirkby Stephen** (£388): 8.8 from 5 reviews.
- **1692 Wasdale**: too far west for the journey limit.
- **The Coppice, Windermere**: 8.8 with mattress complaints.
- **Low Mill Guest House, Bainbridge**: own site had a certificate error; not pursued.
- **Mallyan Spout Hotel, Goathland**: New Year package is 30 Dec to 1 Jan from £700; wrong dates and over budget (used only as a nearby event).

## Apify spend

About **US$1.00 of the US$2.00 budget**: six Booking.com runs (roughly 105 to 135 items, about $0.50) and three Airbnb runs (about 112 items, about $0.25), plus actor start costs. All final verification and photo checks were done on live pages in Chrome at no cost. Firecrawl was not used.
