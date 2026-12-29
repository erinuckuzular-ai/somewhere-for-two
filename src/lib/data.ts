import { useMemo } from 'react'
import propertiesJson from '../data/properties.json'
import metaJson from '../data/meta.json'
import { plan, score, type Plan, type Score } from './calc'
import { useStore } from './store'
import { CITIES, type City } from './cities'
import type { Meta, Property } from './types'

export const properties = propertiesJson as unknown as Property[]
export const meta = metaJson as unknown as Meta
export const byId = new Map(properties.map((p) => [p.id, p]))

/** The collection people choose from: verified and bookable, main list plus the stretch set. */
export const collection = properties.filter((p) => !p.list && (p.tier === 'main' || p.tier === 'stretch'))
export const mainList = properties.filter((p) => p.tier === 'main')
export const stretchList = properties.filter((p) => p.tier === 'stretch')
export const beyondList = properties.filter((p) => p.tier === 'beyond')
export const unverifiedList = properties.filter((p) => p.tier === 'unverified')

export interface Row {
  p: Property
  plan: Plan
  score: Score
  rank: number
}

/** The main list (`rows`), the separate city lists (`lists`), and `map` to look up any place in any of them. */
export function useRows(): { rows: Row[]; lists: Record<City, Row[]>; map: Map<string, Row> } {
  const settings = useStore((s) => s.settings)
  const weights = useStore((s) => s.weights)
  const routeChoice = useStore((s) => s.routeChoice)
  return useMemo(() => {
    const every: Row[] = properties.map((p) => {
      const pl = plan(p, settings, routeChoice[p.id])
      return { p, plan: pl, score: score(p, pl, weights, settings), rank: 0 }
    })
    const rows = every.filter((r) => !r.p.list)
    const lists = Object.fromEntries(CITIES.map((c) => [c, every.filter((r) => r.p.list === c)])) as Record<City, Row[]>
    for (const set of [rows, ...Object.values(lists)]) {
      const ranked = set.filter((r) => r.p.tier === 'main' || r.p.tier === 'stretch').sort((a, b) => b.score.total - a.score.total)
      ranked.forEach((r, i) => (r.rank = i + 1))
    }
    return { rows, lists, map: new Map(every.map((r) => [r.p.id, r])) }
  }, [settings, weights, routeChoice])
}

export const countryName: Record<string, string> = {
  GB: 'United Kingdom',
  FR: 'France',
  BE: 'Belgium',
  NL: 'Netherlands',
  DE: 'Germany',
  LU: 'Luxembourg',
}

export const categoryName: Record<string, string> = {
  'woodland-cabins': 'Woodland cabins and lodges',
  'hot-tub-retreats': 'Private hot tub retreats',
  'chateaux-castles': 'Châteaux, castles and estates',
  'spa-wellness': 'Spa and wellness',
  'countryside-cottages': 'Romantic countryside cottages',
  'lakeside-waterfront': 'Lakeside and waterfront',
  'mountain-forest-chalets': 'Mountain and forest',
  'architectural-unusual': 'Architectural and unusual',
  'village-retreats': 'Picturesque village retreats',
  'hidden-gems': 'Exceptional value hidden gems',
}

// ── Editorial collections ────────────────────────────────────────────────────────────
export interface Collection {
  slug: string
  title: string
  line: string
  test: (r: Row) => boolean
}

const has = (r: Row, ...tags: string[]) => r.p.tags.some((t) => tags.some((x) => t.toLowerCase().includes(x)))

export const collections: Collection[] = [
  {
    slug: 'into-the-woods',
    title: 'Into the Woods',
    line: 'Cabins, forests and trees outside the window.',
    test: (r) => ['woodland-cabins', 'mountain-forest-chalets'].includes(r.p.category) || has(r, 'woodland', 'forest', 'secluded'),
  },
  {
    slug: 'a-little-luxury',
    title: 'A Little Luxury',
    line: 'Hot tubs, saunas, deep baths and somebody else making breakfast.',
    test: (r) => !!r.p.features.hotTub || !!r.p.features.sauna || r.p.features.spa || (r.p.features.bathtub && r.p.assessment.quality >= 8),
  },
  {
    slug: 'somewhere-historic',
    title: 'Somewhere Historic',
    line: 'Manors, mills, almshouses, châteaux and old inns.',
    test: (r) => r.p.category === 'chateaux-castles' || has(r, 'historic', 'century', 'château', 'chateau', 'converted', 'manor', 'mill'),
  },
  {
    slug: 'across-the-channel',
    title: 'Across the Channel',
    line: 'France, Belgium and the Netherlands, ferry included in the price.',
    test: (r) => r.p.country !== 'GB',
  },
  {
    slug: 'stay-closer-to-home',
    title: 'Stay Closer to Home',
    line: 'No crossing, no passports, more of the day to yourselves.',
    test: (r) => r.p.country === 'GB',
  },
  {
    slug: 'just-the-two-of-us',
    title: 'Just the Two of Us',
    line: 'Whole places with your own front door.',
    test: (r) => r.p.features.entire,
  },
  {
    slug: 'the-hidden-gems',
    title: 'The Hidden Gems',
    line: 'Places you would not have found on the first page.',
    test: (r) => r.p.category === 'hidden-gems' || (r.plan.total < 420 && (r.p.reviews.score ?? 0) / r.p.reviews.scale >= 0.95),
  },
  {
    slug: 'worth-the-drive',
    title: 'Worth the Drive',
    line: 'Further than you planned, better than you expected.',
    test: (r) => r.plan.out.elapsedMin >= 300 && r.score.total >= 62,
  },
  {
    slug: 'champagne-at-midnight',
    title: 'Champagne at Midnight',
    line: 'A terrace, a fire pit, a balcony or a square to see the year in.',
    test: (r) => r.p.assessment.nye >= 7.5,
  },
  {
    slug: 'the-best-of-everything',
    title: 'The Best of Everything',
    line: 'Our highest scores across the whole collection.',
    test: (r) => r.rank > 0 && r.rank <= 12,
  },
  {
    slug: 'under-400',
    title: 'Under £400',
    line: 'Everything in, door to door, for less than four hundred pounds.',
    test: (r) => r.plan.total < 400,
  },
  {
    slug: 'less-than-four-hours-away',
    title: 'Less Than Four Hours Away',
    line: 'Door to door, stops included.',
    test: (r) => r.plan.out.elapsedMin < 240,
  },
]

// ── Filters ──────────────────────────────────────────────────────────────────────────
export interface Filters {
  q: string
  maxTotal: number | null
  maxAccommodation: number | null
  maxDoorHours: number | null
  maxDriveHours: number | null
  maxMiles: number | null
  maxTransport: number | null
  where: 'all' | 'uk' | 'europe'
  countries: string[]
  regions: string[]
  crossing: 'any' | 'none' | 'ferry' | 'leshuttle'
  categories: string[]
  hotTub: boolean
  sauna: boolean
  pool: boolean
  fireplace: boolean
  bathtub: boolean
  entire: boolean
  scenic: boolean
  minReview: number | null // on a ten-point scale
  restaurants: boolean
  activities: boolean
  fireworks: boolean
  tollFree: boolean
  verifiedOnly: boolean
  includeStretch: boolean
  includeBeyond: boolean
  collection: string | null
}

export const emptyFilters: Filters = {
  q: '',
  maxTotal: null,
  maxAccommodation: null,
  maxDoorHours: null,
  maxDriveHours: null,
  maxMiles: null,
  maxTransport: null,
  where: 'all',
  countries: [],
  regions: [],
  crossing: 'any',
  categories: [],
  hotTub: false,
  sauna: false,
  pool: false,
  fireplace: false,
  bathtub: false,
  entire: false,
  scenic: false,
  minReview: null,
  restaurants: false,
  activities: false,
  fireworks: false,
  tollFree: false,
  verifiedOnly: true,
  includeStretch: true,
  includeBeyond: false,
  collection: null,
}

export const reviewOutOfTen = (p: Property) => (p.reviews.score == null ? null : (p.reviews.score / p.reviews.scale) * 10)

export function passes(r: Row, f: Filters): boolean {
  const { p, plan: pl } = r
  if (p.tier === 'unverified' && f.verifiedOnly) return false
  if (p.tier === 'stretch' && !f.includeStretch) return false
  if (p.tier === 'beyond' && !f.includeBeyond) return false
  if (f.q) {
    const hay = `${p.name} ${p.locality} ${p.region} ${p.type} ${p.tags.join(' ')} ${p.distinctive}`.toLowerCase()
    if (!f.q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false
  }
  if (f.maxTotal != null && pl.total > f.maxTotal) return false
  if (f.maxAccommodation != null && pl.accommodation > f.maxAccommodation) return false
  if (f.maxDoorHours != null && pl.out.elapsedMin > f.maxDoorHours * 60) return false
  if (f.maxDriveHours != null && pl.out.driveMin > f.maxDriveHours * 60) return false
  if (f.maxMiles != null && pl.out.roadKm / 1.609344 > f.maxMiles) return false
  if (f.maxTransport != null && pl.transportCost > f.maxTransport) return false
  if (f.where === 'uk' && p.country !== 'GB') return false
  if (f.where === 'europe' && p.country === 'GB') return false
  if (f.countries.length && !f.countries.includes(p.country)) return false
  if (f.regions.length && !f.regions.includes(p.region)) return false
  if (f.crossing === 'none' && pl.crossing) return false
  if (f.crossing === 'ferry' && pl.crossing?.mode !== 'ferry') return false
  if (f.crossing === 'leshuttle' && pl.crossing?.mode !== 'train') return false
  if (f.categories.length && !f.categories.includes(p.category)) return false
  if (f.hotTub && p.features.hotTub !== 'private') return false
  if (f.sauna && !p.features.sauna) return false
  if (f.pool && !p.features.pool) return false
  if (f.fireplace && !p.features.fireplace) return false
  if (f.bathtub && !p.features.bathtub) return false
  if (f.entire && !p.features.entire) return false
  if (f.scenic && !p.features.scenic) return false
  if (f.minReview != null && (reviewOutOfTen(p) ?? 0) < f.minReview) return false
  if (f.restaurants && !p.restaurants.some((x) => x.driveMin != null && x.driveMin <= 15)) return false
  if (f.activities && p.nearby.filter((x) => x.driveMin != null && x.driveMin <= 30).length < 3) return false
  if (f.fireworks && !['confirmed', 'possible'].includes(p.nye.fireworks.status)) return false
  if (f.tollFree && pl.tollTotal > 0) return false
  if (f.collection) {
    const c = collections.find((x) => x.slug === f.collection)
    if (c && !c.test(r)) return false
  }
  return true
}

export type SortKey = 'score' | 'total' | 'journey' | 'review' | 'accommodation' | 'distance'

export function sortRows(rows: Row[], key: SortKey): Row[] {
  const f: Record<SortKey, (r: Row) => number> = {
    score: (r) => -r.score.total,
    total: (r) => r.plan.total,
    journey: (r) => r.plan.out.elapsedMin,
    review: (r) => -(reviewOutOfTen(r.p) ?? 0),
    accommodation: (r) => r.plan.accommodation,
    distance: (r) => r.plan.out.roadKm,
  }
  return [...rows].sort((a, b) => f[key](a) - f[key](b))
}

/** Labels for the active filters, each with a function that clears just that one. */
export function activeChips(f: Filters): { label: string; clear: Partial<Filters> }[] {
  const chips: { label: string; clear: Partial<Filters> }[] = []
  const coll = f.collection && collections.find((c) => c.slug === f.collection)
  if (coll) chips.push({ label: coll.title, clear: { collection: null } })
  if (f.q) chips.push({ label: `“${f.q}”`, clear: { q: '' } })
  if (f.maxTotal != null) chips.push({ label: `Trip total up to £${f.maxTotal}`, clear: { maxTotal: null } })
  if (f.maxAccommodation != null) chips.push({ label: `Stay up to £${f.maxAccommodation}`, clear: { maxAccommodation: null } })
  if (f.maxDoorHours != null) chips.push({ label: `Door to door within ${f.maxDoorHours} h`, clear: { maxDoorHours: null } })
  if (f.maxDriveHours != null) chips.push({ label: `Driving within ${f.maxDriveHours} h`, clear: { maxDriveHours: null } })
  if (f.maxMiles != null) chips.push({ label: `Within ${f.maxMiles} road miles`, clear: { maxMiles: null } })
  if (f.maxTransport != null) chips.push({ label: `Transport up to £${f.maxTransport}`, clear: { maxTransport: null } })
  if (f.where !== 'all') chips.push({ label: f.where === 'uk' ? 'UK only' : 'Continental Europe', clear: { where: 'all' } })
  f.countries.forEach((c) => chips.push({ label: countryName[c] || c, clear: { countries: f.countries.filter((x) => x !== c) } }))
  f.regions.forEach((c) => chips.push({ label: c, clear: { regions: f.regions.filter((x) => x !== c) } }))
  if (f.crossing !== 'any') chips.push({ label: { none: 'No crossing', ferry: 'By ferry', leshuttle: 'By LeShuttle' }[f.crossing], clear: { crossing: 'any' } })
  f.categories.forEach((c) => chips.push({ label: categoryName[c] || c, clear: { categories: f.categories.filter((x) => x !== c) } }))
  if (f.hotTub) chips.push({ label: 'Private hot tub', clear: { hotTub: false } })
  if (f.sauna) chips.push({ label: 'Sauna', clear: { sauna: false } })
  if (f.pool) chips.push({ label: 'Pool', clear: { pool: false } })
  if (f.fireplace) chips.push({ label: 'Fire or stove', clear: { fireplace: false } })
  if (f.bathtub) chips.push({ label: 'Bathtub', clear: { bathtub: false } })
  if (f.entire) chips.push({ label: 'Whole place to yourselves', clear: { entire: false } })
  if (f.scenic) chips.push({ label: 'Scenic surroundings', clear: { scenic: false } })
  if (f.minReview != null) chips.push({ label: `Reviews ${f.minReview.toFixed(1)}+ out of 10`, clear: { minReview: null } })
  if (f.restaurants) chips.push({ label: 'Restaurant within 15 min', clear: { restaurants: false } })
  if (f.activities) chips.push({ label: 'Three or more things to do nearby', clear: { activities: false } })
  if (f.fireworks) chips.push({ label: 'Fireworks possible', clear: { fireworks: false } })
  if (f.tollFree) chips.push({ label: 'Toll-free route', clear: { tollFree: false } })
  if (!f.includeStretch) chips.push({ label: 'Stretch set hidden', clear: { includeStretch: true } })
  if (f.includeBeyond) chips.push({ label: 'Including beyond the limit', clear: { includeBeyond: false } })
  if (!f.verifiedOnly) chips.push({ label: 'Including unconfirmed', clear: { verifiedOnly: true } })
  return chips
}

/** Central Brussels stays where the room and two nights' parking together come to about £400. */
export const CENTRAL_KM = 3
export const CENTRAL_MAX = 440
export const stayAndParking = (p: Property) => (p.price.amount ?? 0) + p.price.parking
export const isCentral = (p: Property) =>
  p.list === 'brussels' && p.price.amount != null && p.price.parking > 0 && stayAndParking(p) <= CENTRAL_MAX && Math.hypot((p.lat - 50.8467) * 111.2, (p.lng - 4.3525) * 69.9) <= CENTRAL_KM
