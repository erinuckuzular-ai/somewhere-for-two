import type { Property } from './types'

export const gbp = (n: number, digits = 0) =>
  `£${n.toLocaleString('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`

export const hm = (min: number) => {
  const m = Math.round(min)
  const h = Math.floor(m / 60)
  const r = m % 60
  if (h === 0) return `${r} min`
  return r === 0 ? `${h} h` : `${h} h ${String(r).padStart(2, '0')}`
}

export const miles = (km: number) => Math.round(km / 1.609344)

export const review = (p: Property) => {
  if (p.reviews.score == null) return null
  const s = p.reviews.scale === 5 ? p.reviews.score.toFixed(2) : p.reviews.score.toFixed(1)
  return `${s}/${p.reviews.scale}`
}

export const checkedAt = (iso: string | null) => {
  if (!iso) return 'not recorded'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return (
    d.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC'
  )
}

export const flag: Record<string, string> = { GB: 'UK', FR: 'France', BE: 'Belgium', NL: 'Netherlands', DE: 'Germany', LU: 'Luxembourg' }

export const statusLabel: Record<string, string> = {
  verified: 'Verified available',
  unconfirmed: 'Availability unconfirmed',
  unavailable: 'No longer available',
  enquiry: 'Requires direct enquiry',
}

export const plural = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`

/** Short feature labels for cards, most distinctive first. */
export function featureLabels(p: Property, max = 3): string[] {
  const f = p.features
  const out: string[] = []
  if (f.hotTub === 'private') out.push('Private hot tub')
  if (f.sauna === 'private') out.push('Private sauna')
  if (f.hotTub === 'shared') out.push('Shared hot tub')
  if (f.sauna === 'shared') out.push('Shared sauna')
  if (f.spa && !f.hotTub && !f.sauna) out.push('Spa access')
  if (f.fireplace === 'private') out.push('Own fire or stove')
  if (f.bathtub) out.push('Bathtub')
  if (f.fireplace === 'outdoor') out.push('Fire pit')
  if (f.fireplace === 'shared') out.push('Fireside lounge')
  if (f.entire) out.push('Whole place')
  if (f.breakfast) out.push('Breakfast included')
  if (f.restaurantOnSite) out.push('Restaurant on site')
  if (f.kitchen && !f.entire) out.push('Kitchen')
  return out.slice(0, max)
}
