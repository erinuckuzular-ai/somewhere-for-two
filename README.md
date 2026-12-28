# Somewhere for Two

Two nights. One road trip. A new year.

A small travel site for choosing a New Year's Eve getaway for two, leaving Islington, London on 31 December 2026 and returning on 2 January 2027. It holds 50 researched places with the full cost of getting to each one, and tools for narrowing them down to a winner.

## Run it

Needs Node 22 or later.

```bash
npm install
npm run dev      # http://localhost:5173/somewhere-for-two/
npm run build    # type-checks, then writes dist/
npm run lint
```

There are no API keys, accounts or servers. Everything a visitor chooses is kept in their own browser, and moves between phones only through a link or file they send.

## Where things live

| Path | What it holds |
| --- | --- |
| `research/properties/*.json` | One record per place, as researched, with sources and check times |
| `research/transport/` | Crossing fares and times, fuel prices, tolls, road rules, with notes |
| `research/routes/` | Road routes, distances and times for each place |
| `research/corrections.py` | Claims removed or softened because no source backed them |
| `research/held-back.json` | Verified places that did not make the 50, and why |
| `scripts/build_data.py` | Merges the research into the site's data and reports any problems |
| `src/data/`, `public/routes/` | Generated. Do not edit by hand |
| `src/lib/calc.ts` | All journey, cost and score sums |
| `src/lib/store.ts` | Saved choices and the share-link format |
| `src/styles/base.css` | Colours, type and spacing, including the three editions |

## Update a place

1. Edit its record in `research/properties/`. Change `price`, `availability.status` and `availability.checkedAt` together.
   Statuses: `verified`, `unconfirmed`, `unavailable`, `enquire`.
2. Run `npm run data` (needs Python 3). It should end with `PROBLEMS []`.
3. Commit and push to `main`. GitHub Actions publishes the site in a minute or two.

To add a place, add a record with the same fields, then run `python3 research/tools/routes.py` to fetch its route before `npm run data`. To change fares or fuel, edit `research/transport/crossings.json` or `rules.json`.

## How the numbers work

- **Journey time** is door to door: driving with a traffic allowance, check-in, a buffer, the crossing, unloading, and a rest stop about every two and a quarter hours.
- **Trip cost** is the stay with taxes and fees, return fuel, return crossing, tolls and parking.
- **Checked or estimated:** stay prices and crossing fares were read from live pages. Fuel use, traffic and stops are estimates and can be changed on the Budget page.
- **Scores** out of 100 are our own opinion, weighted as the Budget page shows. They are never guest reviews.

## Credits

Maps © OpenStreetMap contributors. Routes from OSRM using OpenStreetMap data. Photographs belong to the owners and platforms credited on each page. They load from the original listings and are not copied into this repository.
