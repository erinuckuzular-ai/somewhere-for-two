# Somewhere for Two — shared research brief

Every research workstream follows this brief so the final dataset is consistent.

## The trip

- A couple (two adults) driving from **Islington, London** in their own car (2021 Mercedes GLA 180 AMG Line, petrol, 1.61 m high).
- **Check-in Thursday 31 December 2026, check-out Saturday 2 January 2027. Two nights.**
- Today is Monday 28 December 2026. This is a very last-minute New Year's Eve booking, so **date-specific availability is the whole point**.
- Target total budget **£500**, preferred maximum **£550**, covering accommodation (with all fees and taxes), return fuel, return Channel crossing, tolls, permits and parking. Food and activities are outside it.
- What they want: romantic, intimate, cosy, private, atmospheric winter escape that feels like an occasion. Genuine character and comfort over luxury branding. A private hot tub, a fire, a beautiful view or setting are the big wins. Peaceful, but with interesting places 15–30 minutes away. Fireworks nearby are a bonus, not a requirement. Not nightlife, not pretentious boutique, not artificial luxury.

## Hard requirements for every main recommendation

1. **Available for both nights** (31 Dec and 1 Jan) for 2 adults, seen on a live booking page or live data pull for those exact dates. Record when you checked.
2. Private indoor toilet and private bathroom inside the room/unit, good shower or bath.
3. Proper double/queen/king bed (not sofa bed, not bunks, not two singles unless they zip as a king).
4. Reliable heating. Practical parking at or right by the property.
5. Strong reviews: Booking.com **8.5+/10** (prefer 9.0+), Airbnb **4.7+/5** with 10+ reviews (absolute floor 4.5). A newer place with few but credible reviews is allowed only if clearly special, and you must say so in `drawbacks`.
6. No cleanliness concerns in reviews. Attractive interiors. Judge the **actual room or unit that is bookable**, not the property in general.
7. No shared bathrooms, outdoor toilets, camping pods, tired budget hotels, chain business hotels, generic serviced apartments, or leftover inventory nobody wanted.
8. Watch for **mandatory New Year's Eve gala dinners or packages**. If compulsory, the cost goes in `mandatoryExtras`, and the place only qualifies if the total still makes sense.

Do not lower the bar to hit a number. A shorter list of real, bookable, lovely places beats a longer padded one. Anything you like but cannot verify goes in with `availability.status` of `unconfirmed` or `enquiry`, never `verified`.

## Budget guide (accommodation ceiling for the two nights, all fees in)

Preliminary transport assumptions: petrol about £0.16 per mile; return Channel crossing roughly £190 (live quotes are being researched separately).

| Where | Accommodation ceiling to stay near £500–550 total | "Stretch" (mark `stretch: true`) |
|---|---|---|
| UK, under 100 miles each way | about £450 | up to £580 |
| UK, 100–200 miles each way | about £420 | up to £550 |
| UK, 200–300 miles each way | about £390 | up to £520 |
| Europe, within 120 km of Calais | about £270 | up to £400 |
| Europe, 120–250 km from Calais | about £240 | up to £380 |
| Europe, 250–380 km from Calais | about £210 | up to £350 |

At most 2 of your properties may be `stretch`. Most must fit the main ceiling. Cheaper is welcome: great value is a category of its own.

## Journey limits

Door to door must be about 7 hours or less (8 for somewhere exceptional), including the crossing and waiting.

- **UK**: free-flow drive from Islington should be **under 5 h** (ideal under 4 h 15). Absolute limit about 5 h 45.
- **Europe**: free-flow drive from the Calais LeShuttle terminal should be **under 3 h 30** (ideal under 2 h 45). Absolute limit about 4 h 15, and only for something exceptional.

Check with the routing helper (real road routing, not straight lines):

```
python3 research/tools/drive.py 51.5416,-0.1031 <lat>,<lng>      # from Islington (UK properties)
python3 research/tools/drive.py 50.9225,1.8126 <lat>,<lng>       # from Calais LeShuttle terminal (Europe)
python3 research/tools/drive.py <prop lat>,<prop lng> <poi lat>,<poi lng> [...]   # property to nearby places
```

## How to find and verify availability

Use live, date-specific sources. Never rely on search-engine snippets or "from" prices.

### Booking.com (Apify actor `voyager/booking-scraper`, via the Apify `call-actor` tool)

Load the Apify tools first with ToolSearch (`select:mcp__eb4ae371-aa92-4a93-acc7-196fbb10b132__call-actor,mcp__eb4ae371-aa92-4a93-acc7-196fbb10b132__get-actor-run,mcp__eb4ae371-aa92-4a93-acc7-196fbb10b132__get-dataset-items`).

Input pattern (returns only properties with rooms available for the dates, with room-level prices):

```json
{"startUrls":[{"url":"https://www.booking.com/searchresults.en-gb.html?ss=Lake+District&nflt=review_score%3D85%3Bhotelfacility%3D63"}],
 "maxItems":35,"sortBy":"bayesian_review_score","currency":"GBP","language":"en-gb",
 "checkIn":"2026-12-31","checkOut":"2027-01-02","rooms":1,"adults":2,"children":0,"minMaxPrice":"0-230"}
```

- `minMaxPrice` is per night. Use `"search":"Durbuy"` instead of `startUrls` for a plain destination search.
- Useful `nflt` filter codes (join with `%3B`): `review_score%3D85` or `%3D90`; `hotelfacility%3D63` hot tub; `hotelfacility%3D54` spa and wellness centre; `hotelfacility%3D433` swimming pool; property types `ht_id%3D220` holiday homes, `ht_id%3D221` lodges, `ht_id%3D223` country houses, `ht_id%3D228` chalets, `ht_id%3D213` villas, `ht_id%3D208` B&Bs, `ht_id%3D216` guest houses; `privacy_type%3D3` entire homes.
- **Always pass** `callOptions: {"maxTotalChargeUsd": 0.3}` and `waitSecs: 0`. Runs take 3–8 minutes; start several, then poll with `get-actor-run` (waitSecs 45). **Your total Apify budget is US$2.00. Keep a running tally and stop when you reach it.** (Booking results cost about $0.004 each, Airbnb about $0.002.)
- When a run finishes, its result has `output.dataset` (a signed URL). Do not pull the items into your context. Instead:

```
python3 research/tools/bk.py fetch "<signed dataset url>" <short-name>     # saves raw file, prints compact table
python3 research/tools/bk.py list <short-name> --flag hot_tub --max 300     # filter the table
python3 research/tools/bk.py show <short-name> <idx>                        # full detail: rooms, prices, facilities, photos
```

- The price to record is the **TOTAL** shown by `bk.py show` for the specific room option (displayed price plus taxes). If it mentions a Genius/member discount, note that in `price.notes`.
- The facility flags are keyword matches and can be wrong (a "hot tub" flag may be a shared spa bath). Read `show` and decide whether it is private or shared.

### Airbnb (Apify actor `tri_angle/airbnb-scraper`)

```json
{"locationQueries":["Durbuy, Belgium"],"maxResults":40,"checkIn":"2026-12-31","checkOut":"2027-01-02",
 "currency":"GBP","locale":"en-GB","adults":2,"priceMax":200}
```

`priceMax` is per night. Pass `callOptions: {"maxTotalChargeUsd": 0.2}`. It finishes in under a minute. Read results with `get-dataset-items` and **always restrict fields** so you do not flood your context, e.g. `fields: "title,propertyType,roomType,locationSubtitle,url,coordinates,rating.guestSatisfaction,rating.reviewsCount,rating.cleanliness,price.label,subDescription.items"`. For a shortlisted listing, fetch just that item (`offset: n, limit: 1`) with `fields: "title,description,amenities,images,houseRules,price,thumbnail,host.isSuperHost"`. The location match is fuzzy: check coordinates.

### Live pages in Chrome (Claude in Chrome)

The user has allowed Claude in Chrome. Use it for direct-booking sites, specialist platforms, and to confirm the final price of your best picks on the live listing page. Load with ToolSearch (`select:mcp__claude-in-chrome__navigate,mcp__claude-in-chrome__get_page_text,mcp__claude-in-chrome__computer,mcp__claude-in-chrome__find,mcp__claude-in-chrome__javascript_tool,mcp__claude-in-chrome__tabs_close_mcp,mcp__claude-in-chrome__browser_batch,mcp__claude-in-chrome__read_page`).

- Other researchers share the same Chrome. **Open your own tab** with `navigate` and `newTab: true`, pass that `tabId` on every call, and close it when finished. Never touch a tab you did not open.
- Prefer `get_page_text` over screenshots. Reject non-essential cookies.
- **Never sign in, never enter personal or payment details, never click through to a reservation or payment step, never make a booking or enquiry.** Looking at prices for dates is fine. If a site needs an enquiry to confirm availability, record the property with status `enquiry`.

### Other tools

WebSearch and Firecrawl (`mcp__2032dfe4-4afc-43bc-85ab-716274db8643__firecrawl_search` / `firecrawl_scrape`) for area research, events and restaurant checks. Use Firecrawl sparingly (it is metered).

## Avoiding duplicates between researchers

Before you commit to a property, check `research/properties/_claimed.txt`. If it is not there, append one line `your-workstream | Property name | town | listing URL` (use `echo "..." >> research/properties/_claimed.txt`) and carry on. If someone else has claimed it, pick another.

## Surroundings and New Year research (for each property)

- 3–5 nearby places worth going (historic towns, villages, castles, walks, viewpoints, thermal baths, markets), each with a **real drive time and distance from the property** (use `drive.py` with real coordinates) and a note on whether it is realistically open or doable on 31 Dec and 1 Jan (1 January is a public holiday everywhere: most shops, museums and many restaurants are shut; walks, viewpoints, villages and some spas are fine).
- 2–3 restaurants or pubs nearby. Say whether New Year's Eve opening is `confirmed-open`, `unconfirmed` or `closed`. Do not invent opening hours.
- New Year's Eve: any **confirmed** public fireworks or celebrations nearby for 31 Dec 2026 (with source), clearly separated from possible or unverified ones. Note the scope for a private celebration at the property. Do not assume private fireworks are allowed.

## Scores (subjective research assessments, 0–10, halves allowed)

| Field | 10 | 8 | 6 | 4 |
|---|---|---|---|---|
| `quality` accommodation quality and character | exceptional design and character, immaculate | very attractive, real character | pleasant, comfortable, a little ordinary | dated or bland |
| `romance` romance, privacy, atmosphere | secluded, intimate, magical | private and atmospheric | nice room in a shared building | busy or impersonal |
| `wellness` wellness and comfort | private hot tub plus sauna or fire, great bathroom | private hot tub, or an excellent spa included | wood burner or roll-top bath, no spa | none |
| `area` surroundings and activities | outstanding landscape plus great towns within 30 min | lovely area, several good outings | pleasant, limited in winter | little to do |
| `nye` New Year's Eve experience | perfect private midnight plus confirmed fireworks/events nearby | great private celebration, something nearby | fine but nothing special | awkward on NYE |

Be honest and use the full range. These will be shown as opinions, never as guest reviews.

## Output

Write a JSON array to `research/properties/<workstream>.json` (valid JSON, UTF-8), one object per property, using exactly this shape. Use `null` for anything you could not establish. **Never invent a value.**

```json
{
  "id": "kebab-case-unique-slug",
  "name": "Property name",
  "unitName": "Exact room or unit that is bookable for the dates",
  "country": "GB | FR | BE | NL | DE | LU",
  "region": "e.g. Cotswolds, Belgian Ardennes, Zeeland",
  "locality": "Village or town, county/province",
  "lat": 51.0, "lng": -1.0, "coordsPrecision": "exact | approximate",
  "type": "cabin | lodge | treehouse | cottage | barn | chateau | castle | manor | country-house-hotel | spa-hotel | inn | bnb | apartment | farmhouse | chalet | villa | mill | chapel | unusual",
  "primaryCategory": "woodland-cabins | hot-tub-retreats | chateaux-castles | spa-wellness | countryside-cottages | lakeside-waterfront | mountain-forest-chalets | architectural-unusual | village-retreats | hidden-gems",
  "tags": ["private-hot-tub", "wood-burner", "forest", "river", "sea", "lake", "mountain-view", "historic", "village", "dog-friendly", "breakfast-included", "kitchen", "design", "secluded"],
  "distinctive": "One line: the thing that makes this place special",
  "summary": "Two or three sentences in your own words describing the stay. Warm, specific, no brochure clichés.",
  "whyGo": ["three or four concrete reasons"],
  "drawbacks": ["honest downsides: e.g. shared spa needs booking, 6 h drive, small room, no dinner on site"],
  "booking": {"platform": "Booking.com | Airbnb | Direct | Canopy & Stars | ...", "url": "deep link with dates and 2 adults pre-filled where the site supports it", "altUrls": []},
  "availability": {"status": "verified | unconfirmed | enquiry | unavailable", "checkedAt": "2026-12-28T17:05:00Z", "evidence": "What you saw, e.g. 'Booking.com live data: Deluxe Double, 1 left, 31 Dec–2 Jan, 2 adults'", "unitsLeft": 1},
  "price": {
    "currency": "GBP | EUR", "accommodation": 0, "cleaningFee": 0, "touristTax": 0,
    "mandatoryExtras": [{"label": "Compulsory NYE dinner for two", "amount": 0}],
    "parkingFee": 0, "total": 0, "verified": true,
    "includes": "e.g. breakfast, spa access, firewood",
    "cancellation": "e.g. non-refundable | free cancellation until 30 Dec",
    "deposit": null, "notes": "anything odd: member discount, tax paid on site, minimum stay"
  },
  "reviews": {"score": 9.4, "scale": 10, "count": 478, "source": "Booking.com"},
  "room": {"bed": "King", "bathroom": "Private en-suite", "bathtub": true, "shower": "Walk-in rain shower", "heating": "Central heating plus wood burner", "kitchen": "Full kitchen | kitchenette | none", "sizeSqm": null},
  "parking": "Free private parking on site",
  "privacy": "entire-place | self-contained-suite | hotel-room",
  "wellness": {
    "hotTub": "private | shared | none", "sauna": "private | shared | none",
    "pool": "private | shared-indoor | shared-outdoor | none",
    "fireplace": "wood-burner | open-fire | electric | shared-lounge | none",
    "spa": "Short description of any spa, or null", "included": true,
    "extraCharges": null, "openOverNewYear": "confirmed | unconfirmed", "notes": "private or shared, hours, booking needed, winter operation"
  },
  "checkIn": "From 15:00", "checkOut": "Until 11:00",
  "images": [{"url": "https://...", "credit": "Booking.com listing", "sourceUrl": "listing url"}],
  "nearby": [{"name": "Bibury", "type": "village | town | castle | walk | viewpoint | spa | market | winery | attraction | nature", "lat": 0, "lng": 0, "driveMin": 18, "distanceKm": 14, "note": "why go", "newYear": "what is realistic on 31 Dec / 1 Jan"}],
  "restaurants": [{"name": "", "driveMin": 0, "note": "", "nyeStatus": "confirmed-open | unconfirmed | closed", "source": "url or null"}],
  "nye": {
    "summary": "How New Year's Eve would actually go here",
    "fireworks": {"status": "confirmed | possible | none-known | restricted", "detail": "", "source": "url or null"},
    "events": [{"name": "", "status": "confirmed | unverified", "detail": "", "source": "url or null"}]
  },
  "assessment": {"quality": 8, "romance": 8.5, "wellness": 7, "area": 8, "nye": 7},
  "sources": [{"label": "Booking.com listing", "url": "https://..."}],
  "stretch": false
}
```

Notes on fields:

- `images`: 5–8 real photos from the listing itself (the first should be the best hero shot, landscape, showing the place at its most inviting; include the actual room/unit and any hot tub or fire). Use the listing's own image URLs (Booking `cf.bstatic.com/.../max1024x768/...`, Airbnb `a0.muscache.com/...`, or the property's own site). Never use stock or generated images.
- `price.total` = accommodation + cleaning + tourist tax + mandatory extras + parking, in the listing currency. If tourist tax is unknown, set `touristTax: null` and say so in `notes`.
- Coordinates: exact where the listing gives them; Airbnb coordinates are approximate, so set `coordsPrecision: "approximate"`.

Also write `research/properties/<workstream>-notes.md`: which regions and platforms you searched, roughly how many candidates you looked at, what you rejected and why, any shortfall against your target, and your Apify spend.

When finished, reply with a short report only (under 200 words): how many `verified` properties you wrote, how many unverified alternates, the three you are most excited about, and anything the lead should know. Do not paste the data back.

## Addendum (28 Dec, 17:10 GMT): dated search results are not proof of availability

Airbnb pads dated searches with similar-date listings, and its Apify actor output can include them too. A property only counts as `verified` if **its own listing page**, with exactly 31 Dec 2026 – 2 Jan 2027 and 2 guests selected, shows a bookable total (Airbnb: a total plus a Reserve button; "Those dates are not available" means it is gone). Apply the same test on every platform.
