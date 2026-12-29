# Somewhere for Two

Two nights. One road trip. A new year.

A small travel site for choosing a New Year's Eve getaway for two, leaving Islington, London on 31 December 2026 and returning on 2 January 2027. It holds the researched places with the full cost of getting to each one, and tools for narrowing them down to a winner.

## Run it

Needs Node 22 or later.

```bash
npm install
npm run dev      # http://localhost:5173/somewhere-for-two/
npm run build    # type-checks, then writes dist/
npm run lint
```

Everything a visitor chooses is kept in their own browser. If they start a shared list, their Love / Maybe / No marks and notes also go to a small Cloudflare Worker (`sync/`), so two phones stay in step. There are no accounts or keys: a list is found only by the long random code in its private link, which is never stored here. The separate answers in Couples mode are not sent there; they move only through a link or file.

## Where things live

| Path | What it holds |
| --- | --- |
| `research/properties/*.json` | One record per place, as researched, with sources and check times |
| `research/transport/` | Crossing fares and times, fuel prices, tolls, road rules, with notes |
| `research/routes/` | Road routes, distances and times for each place |
| `research/corrections.py` | Claims removed or softened because no source backed them |
| `research/held-back.json` | Verified places that were left out, and why |
| `scripts/build_data.py` | Merges the research into the site's data and reports any problems |
| `src/data/`, `public/routes/` | Generated. Do not edit by hand |
| `src/lib/calc.ts` | All journey, cost and score sums |
| `src/lib/store.ts` | Saved choices and the share-link format |
| `src/lib/sync.ts`, `sync/` | The shared list: phone side, and the Cloudflare Worker with its D1 table |
| `research/tools/more_places.py` | Everything added in the second search. Run `build_more.py` after editing |
| `src/styles/base.css` | Colours, type and spacing, including the three editions |

## Update a place

1. Edit its record in `research/properties/`. Change `price`, `availability.status` and `availability.checkedAt` together.
   Statuses: `verified`, `unconfirmed`, `unavailable`, `enquire`.
2. Run `npm run data` (needs Python 3). It should end with `PROBLEMS []`.
3. Commit and push to `main`. GitHub Actions publishes the site in a minute or two.

To add a place, add a record with the same fields, then run `python3 research/tools/routes.py` to fetch its route before `npm run data`. To change fares or fuel, edit `research/transport/crossings.json` or `rules.json`.

To change the shared-list service, edit `sync/worker.js` and run `npx wrangler deploy` inside `sync/` while signed in to Cloudflare.

## How the numbers work

- **Journey time** is door to door: driving with a traffic allowance, check-in, a buffer, the crossing, unloading, and a rest stop about every two and a quarter hours.
- **Trip cost** is the stay with taxes and fees, return fuel, return crossing, tolls and parking.
- **Checked or estimated:** stay prices and crossing fares were read from live pages. Fuel use, traffic and stops are estimates and can be changed on the Budget page.
- **Scores** out of 100 are our own opinion, weighted as the Budget page shows. They are never guest reviews.

## Credits

Maps © OpenStreetMap contributors. Routes from OSRM using OpenStreetMap data. Photographs belong to the owners and platforms credited on each page. They load from the original listings and are not copied into this repository.

## The Belgian city lists

Ghent, Brussels and Antwerp each have a separate list and page (`/#/ghent`, `/#/brussels`, `/#/antwerp`). Their places live in `research/properties/<city>.json` and carry `list: "<city>"` in the dataset, so they never change the main list's order, ranks or counts. Marks and notes are shared with the main list.

- Ghent is written by `research/tools/build_ghent.py`; Brussels and Antwerp by `research/tools/build_brussels_antwerp.py`. Prices, scores and photos are in the matching `-facts.json` file.
- After a change, run the builder, then `python3 research/tools/routes.py`, then `npm run data`.
- Page text, fireworks links and the beer, waffles and chocolate hours are in `src/lib/cities.ts`.
- These lists may include places a little over the eight-hour limit, because the cities were asked for by name.

