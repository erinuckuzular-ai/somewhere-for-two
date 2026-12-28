import type { Row } from './data'
import { hm } from './format'

export interface Step { time: string; title: string; detail: string }
export interface Day { date: string; steps: Step[] }

const mins = (c: string) => { const [h, m] = c.split(':').map(Number); return h * 60 + m }
const at = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m) % 60).padStart(2, '0')}`

/** A realistic two-night plan built from the selected route, the listing's times and the checked places nearby. */
export function itinerary({ p, plan: pl }: Row): Day[] {
  const c = pl.crossing
  const arrive = mins(pl.out.arriveClock)
  const checkIn = mins(p.checkInFrom)
  const near = p.nearby.filter((n) => n.driveMin != null).sort((a, b) => a.driveMin! - b.driveMin!)
  const open = p.restaurants.find((r) => r.nyeStatus === 'confirmed-open')
  const table = open || p.restaurants.find((r) => r.nyeStatus !== 'closed')
  const event = p.nye.events.find((e) => e.status === 'confirmed')
  const fw = p.nye.fireworks
  const f = p.features
  const note = (n: (typeof near)[number], day = '') => {
    // Research notes often read "31 Dec: … 1 Jan: …"; show only the part for the day in question.
    const t = n.newYear || n.note || 'Check New Year opening hours before you go.'
    const m = /^31 Dec(?:ember)?: (.*?) 1 Jan(?:uary)?: (.*)$/.exec(t)
    const part = m ? (day === '1' ? m[2] : day === '31' ? m[1] : '') : t
    return `${n.driveMin} min drive.${part ? ` ${part[0].toUpperCase()}${part.slice(1)}` : ''}`
  }

  const d1: Step[] = [{ time: pl.out.departClock, title: 'Leave Islington', detail: `${pl.out.segments[0].detail}. ${hm(pl.out.elapsedMin)} door to door${pl.out.stopMin ? `, with ${pl.out.stopMin} min of stops` : ''}.` }]
  if (c) d1.push({ time: c.out.depart, title: `${c.operator}, ${c.ukTerminal}`, detail: `Check-in closes ${c.checkInMin} min before. You land at ${c.out.arrive} local time, one hour ahead of London.` })
  const early = arrive < checkIn - 20 && near[0]
  if (early) d1.push({ time: pl.out.arriveClock, title: `First stop: ${near[0].name}`, detail: note(near[0], '31') })
  const settle = Math.max(arrive, checkIn)
  d1.push({ time: at(settle), title: `Check in at ${p.name}`, detail: `${p.checkIn && !/not stated/i.test(p.checkIn) ? `Listed check-in: ${p.checkIn}.` : 'Check-in time was not on the listing, so agree it with the host.'}${pl.out.note ? ' ' + pl.out.note : ''}` })
  if (settle < 18 * 60) d1.push({ time: at(settle + 45), title: f.hotTub === 'private' ? 'Into the hot tub' : f.sauna ? 'Sauna before dinner' : f.fireplace === 'private' ? 'Light the fire' : 'Unpack and slow down', detail: f.hotTub || f.sauna || f.spa ? p.wellness.notes || 'Confirm New Year hours with the host.' : 'It will be dark by about five, so enjoy the room.' })
  d1.push(
    table
      ? { time: '19:30', title: `Dinner: ${table.name}`, detail: `${table.driveMin ? `${table.driveMin} min away. ` : ''}${open ? 'Confirmed open on New Year’s Eve; book ahead.' : 'New Year’s Eve opening is not confirmed, so ring first.'}${f.kitchen ? ' Or bring something good and cook in.' : ''}` }
      : { time: '19:30', title: f.kitchen ? 'Dinner in, just the two of you' : 'Dinner', detail: f.kitchen ? 'You have a kitchen. Shop before you leave London.' : 'We found no confirmed New Year’s Eve table. Ask the host.' },
  )
  d1.push({ time: '23:30', title: event ? event.name : 'Champagne at midnight', detail: event ? event.detail || '' : p.nye.summary || 'A quiet midnight at the property.' })
  if (!event && fw.detail) d1.push({ time: '00:00', title: fw.status === 'confirmed' ? 'Fireworks' : 'About fireworks', detail: fw.detail })

  const d2: Step[] = [{ time: '09:30', title: f.breakfast ? 'A slow breakfast, included' : 'A slow breakfast', detail: f.breakfast ? 'Served at the property. Ask about New Year’s Day hours.' : f.kitchen ? 'Make it yourselves; most cafés will be shut or late today.' : 'Arrange this ahead: most cafés open late or not at all today.' }]
  const outs = near.filter((n) => !early || n !== near[0])
  if (outs[0]) d2.push({ time: '11:00', title: outs[0].name, detail: note(outs[0], '1') })
  d2.push({ time: '13:30', title: 'Lunch', detail: '1 January is a public holiday. Book a table before you travel, or pack a picnic.' })
  if (outs[1]) d2.push({ time: '14:45', title: outs[1].name, detail: note(outs[1], '1') })
  d2.push({ time: '17:30', title: f.hotTub || f.sauna || f.spa ? 'Back for a soak' : f.fireplace ? 'Back to the fire' : 'Back to the room', detail: f.hotTub || f.sauna || f.spa ? p.wellness.extraCharges || 'Confirm the hours with the host.' : 'Second night, nowhere to be.' })

  const d3: Step[] = [
    { time: '08:45', title: 'Breakfast and pack', detail: p.checkOut && !/not stated/i.test(p.checkOut) ? `Listed check-out: ${p.checkOut}.` : 'Check-out time was not on the listing. Ask the host.' },
  ]
  const leave = mins(pl.back.departClock)
  const gap = leave - mins(p.checkOutBy)
  const last = outs[2] || near[near.length - 1]
  if (gap >= 75 && last) d3.push({ time: p.checkOutBy, title: `On the way: ${last.name}`, detail: note(last) })
  d3.push({ time: pl.back.departClock, title: 'Set off', detail: `${hm(pl.back.elapsedMin)} door to door.${pl.back.note ? ' ' + pl.back.note : ''}` })
  if (c) d3.push({ time: c.back.depart, title: `${c.operator} home`, detail: `Leaves ${c.euTerminal}. Lands at ${c.back.arrive} UK time.` })
  d3.push({ time: pl.back.arriveClock, title: 'Home', detail: 'Islington, UK time.' })
  return [
    { date: 'Thursday 31 December', steps: d1 },
    { date: 'Friday 1 January', steps: d2 },
    { date: 'Saturday 2 January', steps: d3 },
  ]
}
