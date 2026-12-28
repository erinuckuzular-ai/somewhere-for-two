# uk-east-mid research notes

Stay: Thu 31 Dec 2026 to Sat 2 Jan 2027, 2 adults, driving from Islington. All checks made on Mon 28 Dec 2026, roughly 16:20 to 17:05 UTC.

## Result

- 10 properties with `availability.status: "verified"` and 1 alternate marked `unconfirmed` (Nether Farm Roundhouses), in `uk-east-mid.json`.
- Every verified property was opened on its own dated listing page twice (about 16:54 and again 17:01-17:02 UTC) and showed a bookable total for exactly 31 Dec to 2 Jan: Airbnb pages showed a total and a Reserve button; Booking.com pages showed the room row with price and units left. Search-result availability was never trusted.
- Stretch flags used: 2 (Converted Cider Press at £425, about £5 over the ~£420 guide for 100-200 miles; Nether Farm alternate at £528).

| Property | Area | Total | Drive (free-flow) | Platform |
|---|---|---|---|---|
| Wren Lodge (private hot tub) | Lingwood, Norfolk | £296 | 123 mi / 2h30 | Airbnb |
| The Art Studio (private sauna) | Wymondham, Norfolk | £305 | 102 mi / 2h06 | Airbnb |
| The Woodshed | Ubbeston, Suffolk | £379 | 97 mi / 2h16 | Airbnb |
| The Den, Pudding Bag Cottage | Exton, Rutland | £250 | 111 mi / 2h16 | Airbnb |
| Converted Cider Press (stretch) | Symonds Yat West, Herefordshire | £425 | 132 mi / 3h06 | Airbnb |
| Old White Hart, Superior Queen | Lyddington, Rutland | £300 (+ optional/possibly required NYE dinner £75pp) | 92 mi / 2h06 | Booking.com |
| Winsley Park Farm, Deluxe King | near Leominster, Herefordshire | £351 incl. breakfast | 138 mi / 3h21 | Booking.com |
| Tirah Guest House, Superior King | Aldringham (Aldeburgh), Suffolk | £330 incl. breakfast | 100 mi / 2h18 | Booking.com |
| The Red Lion Inn, King Room | Partney, Lincolnshire Wolds | £240 incl. breakfast | 146 mi / 3h08 | Booking.com |
| Pandy B&B, Deluxe King with balcony | Dorstone, Golden Valley | £270 incl. breakfast | 149 mi / 3h33 | Booking.com |
| Nether Farm Roundhouses (alternate, stretch) | Ashbourne, Derbyshire | £528 | 140 mi / 2h58 | Booking.com |

## Regions and platforms searched

- Booking.com via the Apify `voyager/booking-scraper` (dated, 2 adults, review-score sort, up to about £230/night): Norfolk, Suffolk, Peak District, Shropshire, Herefordshire, Rutland, Lincolnshire Wolds, each with a 9.0+ filter, and Norfolk, Peak District, Shropshire and Herefordshire again with the hot-tub filter.
- Airbnb: one small Apify pull (results were scattered and the amenity filter was ignored), then live dated searches in Chrome with entire-home, hot-tub, indoor-fireplace and Guest-favourite filters for Norfolk, Suffolk, Southwold, Holt, Wroxham, Derbyshire/Peak District (including a map-bounded search), Shropshire, Ludlow, Church Stretton, Herefordshire, Malvern Hills, Rutland and Lincolnshire.
- Roughly 350+ candidates scanned across both platforms; about 30 opened on their own dated pages.
- Surroundings, restaurant and New Year research was done by web search and by reading venue and tourist-board pages (three delegated research passes). Statuses marked `confirmed-open` rest on a dated 2026 page or post; several rest on social-media posts. Restaurant coordinates were estimated, and drive times to them come from `drive.py` on those estimates.

## Shortfalls against the target

- Private hot tubs are effectively sold out for New Year across the patch within budget. Airbnb's hot-tub filter returned 0-3 exact-date results per county and "no exact matches" for the Peak District. Wren Lodge is the only confirmed one, and it is a plain pine cabin (scored honestly: quality 6). Nether Farm may have one but the remaining unit is not identified.
- No woodland cabin, lakeside lodge, mill or chapel conversion passed all the hard requirements and was still bookable. Winsley Park Farm (lake-view room) is the nearest thing to waterside and is a B&B room, not a lodge.
- No verified Shropshire or Peak District property. The Shropshire pick (Cosy retreat on the Long Mynd, £330) showed a total at about 16:40 and then "dates not available" at 16:54, so it was dropped.
- Five of the ten verified stays are B&B or inn rooms rather than private places.
- Three properties (Tirah, Red Lion, Pandy) have no restaurant confirmed open on New Year's Eve; phone numbers are in the JSON notes where found.
- No free public midnight fireworks were found anywhere in the patch. The only free display is Great Yarmouth's on New Year's Day at 5:30pm (and Cromer at 5pm, outside the radius).

## Rejected, and why

- Cosy retreat on the Long Mynd (Wentnor): became unavailable during the session.
- Foxbrake (Richards Castle) and Characterful mid-terrace / Rose Cottage (Matlock): appeared in dated Airbnb searches but their own pages said the dates were not available.
- Warren Bothy (Lydbury North): toilet and sink only, outdoor shower, no heating or hot water listed.
- Alder at Fen Lodge (Westleton): private bathroom is in a separate building a short walk from the hut.
- Escape to the country (Waterhouses): static caravan.
- The Studio at Stone House: bookable at £228 but garish decor, not romantic.
- Partridge Lodge (Suffolk): family holiday complex, hot tub shared and charged extra.
- Grooms Cottage (King's Lynn): £421 with an electric fire, weak value; not rechecked.
- The Crown Inn, Stoke by Nayland: good (9.3) but £465 for a room, stretch pricing with nothing special to justify it.
- Yorkshire Bridge Inn (Bamford) at £429 and Wizards Thatch (Alderley Edge, themed, outside the patch): not pursued.
- Chain hotels, Holiday Inns, Cromer Country Club and serviced apartments in the Booking results: excluded by the brief.
- Bookable but not written up (weaker than the picks or duplicating an area): Willow Farm Barn (Poringland, £300), Delightful Barn Conversion (Kings Cliffe, £260), The Barn (Bredenbury, £387), Through the Green Swampy Door (Holmer, £292), Hideaway in the garden annexe (Great Malvern, £250), Patch Meadow (Cheadle, £380), Arrowwood Self Catering (Kington, £210 in the Apify pull), George & Dragon (Seaton, 8.9, £232-258). The first six showed a total on their own Airbnb page earlier in the session and were not rechecked at the end; they are leads if the lead wants more depth.

## Things the lead should know

- Old White Hart: Booking.com's scraped room data says "Private hot tub, Spa bath" but the live room row shows only "Spa bath". Treat it as an in-room whirlpool bath. The inn advertises New Year's Eve at £75 per head with dancing; whether room guests must take it is not stated, so it is in the price notes, not in `mandatoryExtras`. If compulsory the total is £450, still inside the under-100-mile ceiling.
- The Art Studio: the only shower is a heated outdoor one; indoors there is a freestanding bath and a WC. It passes the "good shower or bath inside" rule on the bath, but flag it to the couple. Non-refundable.
- The Den: parking is free on the village street, not a private space.
- Wren Lodge and The Den do not state the bed size on the listing.
- The Woodshed's Airbnb pin is approximate and sits on Laxfield; the listing says Ubbeston. Drive times from it are indicative.
- Booking.com free-cancellation windows on Old White Hart and Tirah close on 29 Dec, so everything is effectively non-refundable except Wren Lodge (free until 14:00 on 30 Dec).
- Apify prices can include signed-in or mobile deals: Nether Farm was £493.08 in the pull and £528 on the live signed-out page. All prices in the JSON are from the live pages.
- Dunwich Heath (National Trust) is closed after the July 2026 wildfire; Rutland Water's New Year's Day dip is cancelled; Lyddington Bede House is closed for winter; Tintern Abbey is closed on 1 Jan.

## Apify spend

- Booking scraper: about 182 items across 10 runs, roughly US$0.73.
- Airbnb scraper: about 80 items, roughly US$0.16.
- Total about US$0.89 of the US$2.00 allowance. No Apify runs after about 16:30 UTC.
- Apify returned this account notice during the runs: "You've used 80% of your monthly usage limit of $19.00. When you reach 100%, your Actor runs and other Apify services will be blocked until January 3, 2027."

## Housekeeping

- `_claimed.txt` updated: the 11 properties above are claimed for uk-east-mid; Foxbrake, Alder at Fen Lodge, the Matlock terrace, The Crown Inn and the Long Mynd retreat are released.
- My Chrome tab was closed. No sign-in, enquiry, booking or reservation step was started on any site.
