# Channel crossings: what was checked and what it showed

Checked on Monday 28 December 2026, in the hour or so up to 16:36 GMT, in the operators' own live booking engines (LeShuttle, DFDS, P&O Ferries, Irish Ferries). Every quote is a return for one standard car and two adults, out Thursday 31 December 2026, back Saturday 2 January 2027. No aggregator was needed: all four operators' own sites produced prices. Full departure lists and prices are in `crossings.json`.

Nothing was booked. No account, name, email, registration number or payment detail was entered. On each site the search stopped at the fare-selection or basket-total step.

## The comparison

Prices are the all-in return for a morning outbound and an afternoon return, including each operator's mandatory surcharge.

| Operator and route | Return price | Sailings used | Crossing | How the price was read |
|---|---|---|---|---|
| Irish Ferries, Dover to Calais (Short Break) | £109.00 | 10:15 out, 15:55 back | 1 h 30 | Sum of listed legs; the same-price 07:50 / 15:55 pair was confirmed at £109.00 in the price breakdown |
| P&O Ferries, Dover to Calais (Standard) | £160.50 | 09:45 out, 17:15 back | about 1 h 35 | Cart total |
| P&O Ferries, same fare with a midday return | £111.50 | 09:45 out, 12:00 back | about 1 h 35 | Cart total |
| DFDS, Dover to Calais (Economy) | £192.00 | 07:40 out, 16:35 back | 1 h 40 | Basket total |
| DFDS, Dover to Calais, later outbound | £212 | 09:10 out, 16:35 back | 1 h 40 | Sum of listed legs plus surcharge |
| DFDS, Dover to Dunkirk (Economy) | £192.00 | 08:00 out, 16:00 back | 2 h | Basket total |
| LeShuttle, Folkestone to Calais (Short Stay Saver) | £415 | 09:24 out, 13:36 back | 35 min | Sum of listed legs |
| LeShuttle (Standard) | £448 | 07:54 out, 15:24 back | 35 min | Basket total |

Cheapest at any hour of the day: P&O £81.50 (03:30 out, 01:40 back, cart total), Irish Ferries £99.50 (00:20 out, 01:30 back), DFDS £186 on either route (02:30 or 03:30 back), LeShuttle £314 (23:32 out, 05:24 back).

## Recommendation

- **Cheapest and best overall: Irish Ferries Short Break, £109.00.** The 10:15 sailing suits leaving home at about 07:00, and the 15:55 return lands at Dover at 16:25. The catch is that it is non-refundable, changes cost £20 per journey, and on the day you can only move one sailing either way. The two later Calais sailings on 2 January (18:20 and 20:40) already show no availability, so there is no later fallback until 23:00.
- **If a later return or more slack matters: P&O Standard, £160.50** (09:45 out, 17:15 back). It allows travel within 4 hours either side of the booked time.
- **Fastest: LeShuttle, from £415.** It is a 35-minute crossing, but it costs about four times as much because 2 January returns are heavily booked: the saver fare is sold out on every Calais departure from 15:06 to 19:06, and 12 departures between 14:00 and 20:30 are sold out on every fare.

## Things worth knowing

- **Timetables use local time.** France is one hour ahead. A 10:15 from Dover that takes 1 h 30 arrives at 12:45 French time; a 15:55 from Calais arrives at 16:25 UK time.
- **Surcharges.** DFDS adds an ETS surcharge of £5 per leg; P&O adds a Fuel & Environmental Surcharge of £5 per leg on top of its listed prices; Irish Ferries includes a £17 per leg Vehicle Environmental Charge inside its listed Short Break price. LeShuttle added nothing at the basket stage. No operator showed a booking fee up to the point where the search stopped.
- **Vehicle category.** The car (4.41 m long, 1.61 m high, no roof box) is in the standard category everywhere: LeShuttle "less than 1.85 m", DFDS "standard car <1.85 m x <5 m", P&O "standard <4.7 m length, <1.8 m height", Irish Ferries "up to 1.9 m high". P&O has the tightest limits, and the car is inside them.
- **Short-stay fares.** LeShuttle's Short Stay Saver needs the return completed within 5 calendar days, which this trip meets. Its Day Trip & Overnight fare needs the return by midnight on the second day, so it does not apply. Irish Ferries' Short Break covers returns of 6 hours to 5 days. P&O's listed Standard prices already had a "Mini Break" discount applied.
- **Check-in.** LeShuttle asks drivers to arrive between 1 and 2 hours before departure. DFDS and Irish Ferries close check-in 60 minutes before sailing. Port of Dover asks drivers to arrive no more than 2 hours before the sailing.
- **EES.** At Dover the new EU Entry/Exit System is not yet applied to cars (Port of Dover page, modified 7 December 2026); cars get the usual French passport check. No operator gives a figure for extra time.
- **Traffic.** Operation Brock is not deployed and was ruled out for the Christmas holidays. Dover's A20 holding system was used on 23 December and can be switched on at short notice. A French border IT outage on 23 December caused waits of up to 90 minutes at Dover.

## What could not be verified, and why

- **Several totals are sums, not basket readings.** The LeShuttle saver totals, the DFDS £212 and £186 figures, the Irish Ferries 10:15 pair and its Economy, Flexi and Flexi+ totals, and the P&O Flexi totals were added up from the live per-leg prices. On each site at least one pair was selected and the basket matched the same arithmetic. Each fare in the JSON says which kind it is.
- **Irish Ferries Economy, Flexi and Flexi+ totals** assume the listed prices include the £17 per leg vehicle charge, as the Short Break price does. A banner offering 15% off 2027 travel "applied on Step 3" was not tested, because step 3 asks for personal details.
- **P&O check-in time.** P&O's own route page says both 90 minutes and 60 minutes for vehicles. The JSON records 90 as the safe figure.
- **LeShuttle Flexiplus return price** was not shown (£257 was listed for the outbound leg only), and the amount of LeShuttle's amendment fee is not shown before booking.
- **EES at Folkestone in December.** LeShuttle's pages say there is no biometric capture at its terminals, but they are undated and still carry a "Summer 2026" note, so this is likely but not confirmed.
- **New Year traffic.** No forecast or notice specific to 31 December to 2 January was found for Dover, Folkestone, Calais or Dunkirk. The Operation Brock statements cover "the Christmas holidays" without naming New Year. The Met Office warnings page said it might be out of date; Météo-France was not checked. The effect of the PCS overtime ban on Border Force is unconfirmed.
- **Time to drive off at the other end** is not published by any operator, so `disembarkMinutes` is null throughout.
- **Drive times from Islington** were not part of this check. Where the notes say when to leave home, they assume roughly 2 hours to Dover and a little less to Folkestone.
- **Prices move.** These are snapshots from 28 December; the cheap P&O and Irish Ferries fares and the remaining LeShuttle afternoon returns could change or sell out before booking.
