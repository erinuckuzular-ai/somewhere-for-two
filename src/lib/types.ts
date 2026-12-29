import type { City } from './cities'

// Shape of the generated datasets in src/data. They are produced by scripts/build_data.py
// from the research files; nothing in the components hard-codes a property.

export type Tier = 'main' | 'stretch' | 'beyond' | 'unverified'
export type Level = 'private' | 'shared' | null
export type Fire = 'private' | 'shared' | 'outdoor' | null

export interface Leg {
  km: number
  miles: number
  min: number // free-flow minutes from the router, before any traffic allowance
  roads: string[]
  charged: string[]
}

export interface Toll {
  name: string
  eurOneWay: number
  verified: boolean
  note: string
  alt: { extraMin: number; extraKm: number; description: string; worthIt: string } | null
}

export interface UkJourney {
  kind: 'uk'
  out: Leg
  back: Leg
  notes: string[]
}

export interface EuJourney {
  kind: 'eu'
  legs: Record<string, { out: Leg; back: Leg }> // keyed by continental port: calais | coquelles | dunkirk
  tolls: Toll[]
  notes: string[]
}

export interface Nearby {
  name: string
  type: string
  lat?: number
  lng?: number
  driveMin: number | null
  distanceKm?: number | null
  note?: string | null
  newYear?: string | null
}

export interface Restaurant {
  name: string
  driveMin: number | null
  note?: string | null
  nyeStatus?: string | null
  source?: string | null
}

export interface Property {
  id: string
  name: string
  unitName: string
  country: 'GB' | 'FR' | 'BE' | 'NL' | 'DE' | 'LU'
  region: string
  locality: string
  lat: number
  lng: number
  coordsNote: string
  type: string
  category: string
  tags: string[]
  distinctive: string
  summary: string
  whyGo: string[]
  drawbacks: string[]
  booking: { platform: string; url: string }
  availability: { status: string; checkedAt: string | null; evidence: string | null; unitsLeft: number | null }
  price: {
    currency: 'GBP' | 'EUR'
    amount: number | null
    verified: boolean
    includes: string | null
    cancellation: string | null
    notes: string | null
    cleaning: number
    touristTax: number
    parking: number
    extras: { label: string; amount: number }[]
  }
  reviews: { score: number | null; scale: number; count: number | null; source: string | null }
  room: {
    bed: string | null
    bathroom: string | null
    bathtub: boolean | null
    shower: string | null
    heating: string | null
    kitchen: string | null
    sizeSqm: number | null
  }
  parking: string | null
  privacy: string
  features: {
    hotTub: Level
    sauna: Level
    pool: Level
    spa: boolean
    fireplace: Fire
    bathtub: boolean
    kitchen: boolean
    entire: boolean
    breakfast: boolean
    scenic: boolean
    restaurantOnSite: boolean
  }
  wellness: {
    hotTub: string | null
    sauna: string | null
    pool: string | null
    fireplace: string | null
    spa: string | null
    included: boolean | null
    extraCharges: string | null
    openOverNewYear: string | null
    notes: string | null
  }
  checkIn: string | null
  checkOut: string | null
  checkInFrom: string
  checkInUntil: string | null
  checkOutBy: string
  images: { url: string; credit: string; sourceUrl: string; trim?: boolean }[]
  nearby: Nearby[]
  restaurants: Restaurant[]
  nye: {
    summary: string | null
    fireworks: { status: string; detail: string | null; source?: string | null }
    events: { name: string; status: string; detail?: string | null; source?: string | null }[]
  }
  assessment: { quality: number; romance: number; wellness: number; area: number; nye: number }
  sources: string[]
  tier: Tier
  /** Set only on places in one of the separate city lists. */
  list?: City
  tierReason: string | null
  journey: UkJourney | EuJourney
}

export interface Crossing {
  id: string
  operator: string
  mode: 'ferry' | 'train'
  label: string
  ukPort: 'dover' | 'folkestone'
  euPort: 'calais' | 'coquelles' | 'dunkirk'
  ukTerminal: string
  euTerminal: string
  out: { depart: string; arrive: string } // local clock times, 31 Dec
  back: { depart: string; arrive: string } // local clock times, 2 Jan
  crossingMin: number
  checkInMin: number
  checkInNote: string
  disembarkMin: number
  price: number
  priceIsLive: boolean
  ticketType: string
  flexibility: string
  cancellation: string
  source: string
  bookingUrl: string
  notes: string
}

export interface Transport {
  checkedAt: string
  fx: { gbpToEur: number; asOf: string; source: string }
  fuel: Record<string, { price: number; currency: string; asOf: string; source: string; label: string }>
  vehicle: { model: string; defaultMpg: number; wltpMpg: number; note: string; tankLitres: number }
  ukLegs: Record<'dover' | 'folkestone', { out: Leg; back: Leg }>
  crossings: Crossing[]
  ukCharges: Record<string, { name: string; gbpEachWay: number; verified: boolean; note: string; altExtraMin: number; avoidable: boolean }>
  recommended: { cheapest: string; fastest: string; best: string; why: Record<string, string> }
  rules: {
    lez: { zone: string; cost: string; applies: string; requirement: string }[]
    winter: { country: string; winterTyres: string; compulsoryKit: string }[]
    documents: string[]
    fireworks: { country: string; rule: string; source: string }[]
    traffic: { corridor: string; expectation: string; source: string }[]
    disruption: { topic: string; detail: string }[]
    unverified: string[]
  }
}

export interface Meta {
  builtAt: string
  counts: Record<string, number>
  coverage: { workstream: string; label: string; verified: number; notes: string }[]
  shortfall: string[]
  awards: { key: string; title: string; id: string; reason: string }[]
  itineraries: string[]
  limitations: string[]
}

export type Rating = 'love' | 'maybe' | 'pass'

export interface Settings {
  budget: number
  softMax: number
  mpg: number
  fuelUK: number // GBP per litre
  fuelEU: Record<string, number> // EUR per litre, by country
  crossing: string // 'auto' or a crossing id
  crossingPrice: Record<string, number> // user overrides by crossing id
  avoidTolls: boolean
  restStopMin: number
  bufferMin: number
  trafficPct: number
  parkingExtra: number
  fx: number // EUR per GBP
  food: number
  activities: number
}

export interface Weights {
  quality: number
  romance: number
  value: number
  wellness: number
  area: number
  journey: number
  nye: number
}
