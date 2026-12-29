// Route and cost calculation. Everything on the site that shows a journey time or a trip
// total comes through plan(), so switching a crossing or changing a setting updates every
// dependent figure together.
import type { Crossing, EuJourney, Leg, Property, Settings, Transport, Weights } from './types'
import transportJson from '../data/transport.json'

export const transport = transportJson as unknown as Transport

export const LITRES_PER_GALLON = 4.54609
export const KM_PER_MILE = 1.609344

export const defaultSettings: Settings = {
  budget: 500,
  softMax: 550,
  mpg: transport.vehicle.defaultMpg,
  fuelUK: transport.fuel.GB.price,
  fuelEU: { FR: transport.fuel.FR.price, BE: transport.fuel.BE.price, NL: transport.fuel.NL.price },
  crossing: 'auto',
  crossingPrice: {},
  avoidTolls: false,
  restStopMin: 20,
  bufferMin: 30,
  trafficPct: 10,
  parkingExtra: 0,
  fx: transport.fx.gbpToEur,
  food: 0,
  activities: 0,
}

export const defaultWeights: Weights = { quality: 25, romance: 20, value: 20, wellness: 15, area: 10, journey: 5, nye: 5 }

export type SegKind = 'drive' | 'wait' | 'crossing' | 'disembark' | 'stop'
export interface Segment {
  kind: SegKind
  label: string
  detail: string
  min: number
  km?: number
  from?: string
  to?: string
  estimate: boolean
}

export interface Direction {
  segments: Segment[]
  elapsedMin: number
  driveMin: number
  roadKm: number
  crossingMin: number
  waitMin: number
  stopMin: number
  departClock: string // local time at the starting point
  arriveClock: string // local time at the end point
  departZone: string
  arriveZone: string
  note: string | null
}

export interface CostLine {
  key: string
  label: string
  gbp: number
  verified: boolean
  note?: string
  original?: string
}

export interface Plan {
  crossing: Crossing | null
  out: Direction
  back: Direction
  costs: CostLine[]
  accommodation: number
  transportCost: number
  total: number
  totalWithExtras: number
  roadKmReturn: number
  roadMilesReturn: number
  litres: number
  fuel: { out: number; back: number; total: number }
  tolls: { label: string; gbp: number; verified: boolean; note: string }[]
  tollTotal: number
  tollFreeSaving: { gbp: number; extraMin: number; extraKm: number } | null
  usesTolls: boolean
  budget: 'within' | 'slightly-above' | 'outside'
  customised: boolean
}

/** Check-in that ends at midnight or just after belongs to the end of the day, not the start. */
const closing = (t: string) => (toMin(t) < 6 * 60 ? toMin(t) + 1440 : toMin(t))
const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}
export const clock = (min: number) => {
  const m = ((Math.round(min) % 1440) + 1440) % 1440
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

function stopsFor(driveMin: number) {
  return Math.max(0, Math.ceil(driveMin / 135) - 1)
}

function roadsText(leg: Leg) {
  return leg.roads.length ? leg.roads.join(' · ') : 'Local roads'
}

function driveSeg(label: string, from: string, to: string, leg: Leg, s: Settings, extraMin = 0, extraKm = 0): Segment {
  return {
    kind: 'drive',
    label,
    from,
    to,
    detail: roadsText(leg),
    min: Math.round(leg.min * (1 + s.trafficPct / 100)) + extraMin,
    km: leg.km + extraKm,
    estimate: true,
  }
}

function withStops(seg: Segment, s: Settings, where: string): Segment[] {
  const n = stopsFor(seg.min)
  if (!n || s.restStopMin <= 0) return [seg]
  return [
    seg,
    {
      kind: 'stop',
      label: n === 1 ? 'Rest and fuel stop' : `${n} rest and fuel stops`,
      detail: `${n} × ${s.restStopMin} min ${where}`,
      min: n * s.restStopMin,
      estimate: true,
    },
  ]
}

function summarise(segments: Segment[], departMin: number, zoneShiftMin: number, departZone: string, arriveZone: string, note: string | null): Direction {
  const sum = (k: SegKind[]) => segments.filter((x) => k.includes(x.kind)).reduce((a, b) => a + b.min, 0)
  const elapsed = segments.reduce((a, b) => a + b.min, 0)
  return {
    segments,
    elapsedMin: elapsed,
    driveMin: sum(['drive']),
    roadKm: Math.round(segments.reduce((a, b) => a + (b.kind === 'drive' ? b.km || 0 : 0), 0) * 10) / 10,
    crossingMin: sum(['crossing']),
    waitMin: sum(['wait', 'disembark']),
    stopMin: sum(['stop']),
    departClock: clock(departMin),
    arriveClock: clock(departMin + elapsed + zoneShiftMin),
    departZone,
    arriveZone,
    note,
  }
}

export function crossingPrice(c: Crossing, s: Settings) {
  const o = s.crossingPrice[c.id]
  return typeof o === 'number' && !Number.isNaN(o) ? o : c.price
}

export function crossingsFor(p: Property): Crossing[] {
  if (p.journey.kind !== 'eu') return []
  const legs = p.journey.legs
  return transport.crossings.filter((c) => legs[c.euPort])
}

/** Which crossing applies: the per-property choice, else the global preference, else the best overall. */
export function resolveCrossing(p: Property, s: Settings, choice?: string | null): Crossing | null {
  const options = crossingsFor(p)
  if (!options.length) return null
  const wanted = choice || (s.crossing !== 'auto' ? s.crossing : null)
  const found = wanted ? options.find((c) => c.id === wanted) : null
  if (found) return found
  return rankCrossings(p, s).best
}

function ukCharges(leg: Leg, s: Settings) {
  const out: { label: string; gbp: number; verified: boolean; note: string; extraMin: number }[] = []
  for (const key of leg.charged) {
    const c = transport.ukCharges[key]
    if (!c) continue
    if (s.avoidTolls && c.avoidable) out.push({ label: c.name, gbp: 0, verified: false, note: `Avoided: ${c.note}`, extraMin: c.altExtraMin })
    else out.push({ label: c.name, gbp: c.gbpEachWay, verified: c.verified, note: c.note, extraMin: 0 })
  }
  return out
}

export function plan(p: Property, s: Settings, choice?: string | null): Plan {
  const lPer100 = (100 * LITRES_PER_GALLON) / (s.mpg * KM_PER_MILE)
  const tolls: Plan['tolls'] = []
  let out: Direction
  let back: Direction
  let ukKm = 0
  let euKm = 0
  let crossing: Crossing | null = null
  let tollFreeSaving: Plan['tollFreeSaving'] = null
  let usesTolls = false

  if (p.journey.kind === 'uk') {
    const j = p.journey
    const co = ukCharges(j.out, s)
    const cb = ukCharges(j.back, s)
    usesTolls = j.out.charged.some((k) => transport.ukCharges[k]) || j.back.charged.some((k) => transport.ukCharges[k])
    co.forEach((c) => tolls.push({ label: `${c.label} (outbound)`, gbp: c.gbp, verified: c.verified, note: c.note }))
    cb.forEach((c) => tolls.push({ label: `${c.label} (return)`, gbp: c.gbp, verified: c.verified, note: c.note }))
    if (usesTolls && !s.avoidTolls) {
      const save = [...j.out.charged, ...j.back.charged].map((k) => transport.ukCharges[k]).filter(Boolean)
      tollFreeSaving = {
        gbp: save.reduce((a, c) => a + c.gbpEachWay, 0),
        extraMin: save.reduce((a, c) => a + c.altExtraMin, 0),
        extraKm: 0,
      }
    }
    const oSeg = driveSeg('Drive', 'Islington', p.locality, j.out, s, co.reduce((a, c) => a + c.extraMin, 0))
    const bSeg = driveSeg('Drive', p.locality, 'Islington', j.back, s, cb.reduce((a, c) => a + c.extraMin, 0))
    const oSegs = withStops(oSeg, s, 'on the way')
    const bSegs = withStops(bSeg, s, 'on the way')
    const oElapsed = oSegs.reduce((a, b) => a + b.min, 0)
    // Aim to arrive as check-in opens, but never suggest leaving before 07:00 or after 13:00.
    const depart = Math.min(13 * 60, Math.max(7 * 60, toMin(p.checkInFrom) - oElapsed))
    const late = p.checkInUntil && depart + oElapsed > closing(p.checkInUntil)
    out = summarise(oSegs, depart, 0, 'UK time', 'UK time', late ? `Check-in closes at ${p.checkInUntil}: arrange a later arrival with the host.` : null)
    back = summarise(bSegs, toMin(p.checkOutBy), 0, 'UK time', 'UK time', null)
    ukKm = oSeg.km! + bSeg.km!
  } else {
    const j = p.journey as EuJourney
    crossing = resolveCrossing(p, s, choice)!
    const c = crossing
    const uk = transport.ukLegs[c.ukPort]
    const eu = j.legs[c.euPort]
    const zone = 60 // continental time is one hour ahead of UK time

    // UK-side charges on the way to and from the port
    const co = ukCharges(uk.out, s)
    const cb = ukCharges(uk.back, s)
    co.forEach((x) => tolls.push({ label: `${x.label} (outbound)`, gbp: x.gbp, verified: x.verified, note: x.note }))
    cb.forEach((x) => tolls.push({ label: `${x.label} (return)`, gbp: x.gbp, verified: x.verified, note: x.note }))

    // Continental tolls
    let altMin = 0
    let altKm = 0
    let saveGbp = 0
    let saveMin = 0
    let saveKm = 0
    for (const t of j.tolls) {
      const each = t.eurOneWay / s.fx
      if (t.eurOneWay > 0) usesTolls = true
      if (s.avoidTolls && t.alt) {
        altMin += t.alt.extraMin
        altKm += t.alt.extraKm
        tolls.push({ label: `${t.name} (avoided)`, gbp: 0, verified: false, note: t.alt.description })
      } else if (t.eurOneWay > 0) {
        tolls.push({ label: `${t.name} (each way × 2)`, gbp: each * 2, verified: t.verified, note: `€${t.eurOneWay.toFixed(2)} each way. ${t.note}` })
        if (t.alt) {
          saveGbp += each * 2
          saveMin += t.alt.extraMin * 2
          saveKm += t.alt.extraKm * 2
        }
      }
    }
    const ukSave = [...uk.out.charged, ...uk.back.charged].map((k) => transport.ukCharges[k]).filter(Boolean)
    if (!s.avoidTolls) {
      saveGbp += ukSave.reduce((a, x) => a + x.gbpEachWay, 0)
      saveMin += ukSave.reduce((a, x) => a + x.altExtraMin, 0)
      if (saveGbp > 0) tollFreeSaving = { gbp: saveGbp, extraMin: saveMin, extraKm: saveKm }
    }
    if (ukSave.length) usesTolls = true

    const portUK = c.ukPort === 'dover' ? 'Dover' : 'Folkestone'
    const portEU = c.euPort === 'calais' ? 'Calais' : c.euPort === 'dunkirk' ? 'Dunkirk' : 'Calais (Coquelles)'
    const wait = (dir: 'out' | 'back'): Segment => ({
      kind: 'wait',
      label: 'Check-in and wait',
      detail: `${c.operator} closes check-in ${c.checkInMin} min before departure, plus your ${s.bufferMin} min buffer${dir === 'back' ? ' (French exit and UK border checks are here)' : ''}`,
      min: c.checkInMin + s.bufferMin,
      estimate: false,
    })
    const cross = (dir: 'out' | 'back'): Segment => ({
      kind: 'crossing',
      label: c.mode === 'ferry' ? 'Ferry' : 'LeShuttle',
      from: dir === 'out' ? portUK : portEU,
      to: dir === 'out' ? portEU : portUK,
      detail: `${c.operator} ${dir === 'out' ? c.out.depart : c.back.depart} → ${dir === 'out' ? c.out.arrive : c.back.arrive} local time`,
      min: c.crossingMin,
      estimate: false,
    })
    const off: Segment = {
      kind: 'disembark',
      label: 'Disembark',
      detail: 'Unloading and leaving the terminal (not published by operators)',
      min: c.disembarkMin,
      estimate: true,
    }

    const oUk = driveSeg('Drive to the port', 'Islington', portUK, uk.out, s, co.reduce((a, x) => a + x.extraMin, 0))
    const oEu = driveSeg('Continental drive', portEU, p.locality, eu.out, s, altMin, altKm)
    const oSegs = [oUk, wait('out'), cross('out'), off, ...withStops(oEu, s, 'on the continental leg')]
    const depart = toMin(c.out.depart) - (c.checkInMin + s.bufferMin) - oUk.min
    const oEnd = toMin(c.out.arrive) + off.min + oSegs.slice(4).reduce((a, b) => a + b.min, 0)
    const lateOut = p.checkInUntil && oEnd > closing(p.checkInUntil)
    out = summarise(
      oSegs,
      depart,
      zone,
      'UK time',
      'local time (UK +1)',
      lateOut ? `Arrival is after check-in closes at ${p.checkInUntil}: agree a late arrival with the host or choose an earlier sailing.` : null,
    )

    const bEu = driveSeg('Drive to the port', p.locality, portEU, eu.back, s, altMin, altKm)
    const bUk = driveSeg('Drive home', portUK, 'Islington', uk.back, s, cb.reduce((a, x) => a + x.extraMin, 0))
    const bFirst = withStops(bEu, s, 'on the continental leg')
    const bSegs = [...bFirst, wait('back'), cross('back'), off, bUk]
    const leave = toMin(c.back.depart) - (c.checkInMin + s.bufferMin) - bFirst.reduce((a, b) => a + b.min, 0)
    const slack = leave - toMin(p.checkOutBy)
    back = summarise(
      bSegs,
      leave,
      -zone,
      'local time (UK +1)',
      'UK time',
      slack < 0
        ? `You would need to leave ${Math.abs(slack)} min before the latest check-out to make this sailing.`
        : slack >= 60
          ? `${/not stated/i.test(p.checkOut ?? '') || !p.checkOut ? `We assumed check-out by ${p.checkOutBy}` : `Check-out is by ${p.checkOutBy}`}, which leaves about ${Math.floor(slack / 60)} h ${slack % 60} min free before you need to set off.`
          : null,
    )
    ukKm = oUk.km! + bUk.km!
    euKm = oEu.km! + bEu.km!
  }

  // Costs
  const fxNote = `at £1 = €${s.fx.toFixed(4)}`
  const accAmount = p.price.amount ?? 0
  const accommodation = p.price.currency === 'EUR' ? accAmount / s.fx : accAmount
  const euPrice = p.journey.kind === 'eu' ? (s.fuelEU[p.country] ?? s.fuelEU.FR) / s.fx : 0
  const fuelFor = (uk: number, eu: number) => (uk * lPer100 * s.fuelUK) / 100 + (eu * lPer100 * euPrice) / 100
  const fuelOut = fuelFor(out.segments.filter((x) => x.kind === 'drive')[0]?.km ?? 0, p.journey.kind === 'eu' ? (out.segments.filter((x) => x.kind === 'drive')[1]?.km ?? 0) : 0)
  const fuelTotal = fuelFor(ukKm, euKm)
  const litres = ((ukKm + euKm) * lPer100) / 100
  const tollTotal = tolls.reduce((a, b) => a + b.gbp, 0)
  const cp = crossing ? crossingPrice(crossing, s) : 0
  const extras = p.price.extras.reduce((a, b) => a + b.amount, 0)
  const parking = p.price.parking + s.parkingExtra

  const costs: CostLine[] = [
    {
      key: 'accommodation',
      label: 'Accommodation, two nights',
      gbp: accommodation,
      verified: p.price.verified,
      original: p.price.currency === 'EUR' ? `€${accAmount.toFixed(0)} ${fxNote}` : undefined,
      note: p.price.includes || undefined,
    },
  ]
  if (p.price.cleaning) costs.push({ key: 'cleaning', label: 'Cleaning fee', gbp: p.price.cleaning, verified: p.price.verified })
  if (p.price.touristTax) costs.push({ key: 'tax', label: 'Tourist tax', gbp: p.price.touristTax, verified: p.price.verified })
  p.price.extras.forEach((e, i) => costs.push({ key: `extra${i}`, label: e.label, gbp: e.amount, verified: p.price.verified }))
  costs.push({ key: 'parking', label: 'Parking', gbp: parking, verified: s.parkingExtra === 0 && !/estimat|about|listed|listings|check whether/i.test(p.parking ?? ''), note: s.parkingExtra > 0 ? 'Includes your own parking estimate' : p.parking || 'Free at the property' })
  if (crossing)
    costs.push({
      key: 'crossing',
      label: `Return ${crossing.mode === 'ferry' ? 'ferry' : 'LeShuttle'} (${crossing.operator})`,
      gbp: cp,
      verified: crossing.priceIsLive && s.crossingPrice[crossing.id] === undefined,
      note: s.crossingPrice[crossing.id] !== undefined ? 'Your own figure' : `${crossing.ticketType}, car and two adults, read from the operator's booking engine`,
    })
  costs.push({
    key: 'fuel',
    label: 'Return fuel',
    gbp: fuelTotal,
    verified: false,
    note: `${Math.round(ukKm + euKm)} km at ${s.mpg} mpg (${lPer100.toFixed(1)} l/100 km), about ${litres.toFixed(0)} litres`,
  })
  costs.push({
    key: 'tolls',
    label: 'Return tolls and road charges',
    gbp: tollTotal,
    verified: tolls.every((t) => t.verified) && tolls.length > 0,
    note: tolls.length ? tolls.map((t) => t.label).join('; ') : 'None on this route',
  })
  costs.push({ key: 'permits', label: 'Environmental permits', gbp: 0, verified: true, note: 'None needed for this route and car' })

  const transportCost = cp + fuelTotal + tollTotal
  const total = accommodation + p.price.cleaning + p.price.touristTax + extras + parking + transportCost
  const totalWithExtras = total + s.food + s.activities
  const d = defaultSettings
  const customised =
    s.mpg !== d.mpg || s.fuelUK !== d.fuelUK || s.fx !== d.fx || s.avoidTolls !== d.avoidTolls || s.restStopMin !== d.restStopMin ||
    s.bufferMin !== d.bufferMin || s.trafficPct !== d.trafficPct || s.parkingExtra !== d.parkingExtra ||
    Object.keys(s.crossingPrice).length > 0 || Object.keys(d.fuelEU).some((k) => s.fuelEU[k] !== d.fuelEU[k])

  return {
    crossing,
    out,
    back,
    costs,
    accommodation,
    transportCost,
    total,
    totalWithExtras,
    roadKmReturn: Math.round(ukKm + euKm),
    roadMilesReturn: Math.round((ukKm + euKm) / KM_PER_MILE),
    litres,
    fuel: { out: fuelOut, back: fuelTotal - fuelOut, total: fuelTotal },
    tolls,
    tollTotal,
    tollFreeSaving,
    usesTolls,
    budget: total <= s.budget ? 'within' : total <= s.softMax ? 'slightly-above' : 'outside',
    customised,
  }
}

/** Fastest, cheapest and best-overall crossing for a mainland property. */
export function rankCrossings(p: Property, s: Settings) {
  const options = crossingsFor(p)
  const rows = options.map((c) => {
    const pl = plan(p, { ...s, crossing: c.id }, c.id)
    // "Best overall" trades money against time at £15 per hour of door-to-door travel (both ways).
    const blended = pl.total + ((pl.out.elapsedMin + pl.back.elapsedMin) / 60) * 15
    return { crossing: c, plan: pl, blended }
  })
  const by = <T,>(arr: T[], f: (x: T) => number) => [...arr].sort((a, b) => f(a) - f(b))[0]
  return {
    rows,
    fastest: by(rows, (r) => r.plan.out.elapsedMin + r.plan.back.elapsedMin).crossing,
    cheapest: by(rows, (r) => r.plan.total).crossing,
    best: by(rows, (r) => r.blended).crossing,
  }
}

// ── Preference scoring ────────────────────────────────────────────────────────────────
export interface Score {
  total: number
  parts: Record<keyof Weights, number>
}

export function score(p: Property, pl: Plan, w: Weights, s: Settings): Score {
  const a = p.assessment
  const experience = (a.quality * 25 + a.romance * 20 + a.wellness * 15 + a.area * 10 + a.nye * 5) / 75 // 0-10
  const ratio = Math.min(1.5, Math.max(0.5, s.budget / Math.max(1, pl.total)))
  const value = Math.max(0, Math.min(100, experience * 10 * Math.pow(ratio, 0.8)))
  const hours = pl.out.elapsedMin / 60
  const journey = Math.max(0, Math.min(100, 100 - ((hours - 1.5) / 6.5) * 80))
  const parts = {
    quality: a.quality * 10,
    romance: a.romance * 10,
    value,
    wellness: a.wellness * 10,
    area: a.area * 10,
    journey,
    nye: a.nye * 10,
  }
  const sumW = Object.values(w).reduce((x, y) => x + y, 0) || 1
  const total = (Object.keys(parts) as (keyof Weights)[]).reduce((acc, k) => acc + parts[k] * w[k], 0) / sumW
  return { total, parts }
}
