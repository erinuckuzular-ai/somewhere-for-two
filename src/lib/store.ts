// One persisted store for everything the two of you decide: settings, favourites, ratings,
// notes, comparisons and head-to-head results. It lives in this browser's localStorage.
// The shared marks and notes can follow a second phone too (see sync.ts). The separate answers in
// Couples mode never do: those are exchanged with a link or a file (see encodeShare / decodeShare).
import { useSyncExternalStore } from 'react'
import { defaultSettings, defaultWeights } from './calc'
import type { Rating, Settings, Weights } from './types'
import propertiesJson from '../data/properties.json'

const KEY = 'somewhere-for-two:v1'

export type Who = 'us' | 'a' | 'b'

export interface Duel {
  a: string
  b: string
  winner: string
}

export interface State {
  settings: Settings
  weights: Weights
  favourites: string[]
  ratings: Record<Who, Record<string, Rating>>
  history: Record<Who, string[]> // order in which properties were rated, for undo
  names: { a: string; b: string }
  done: { a: boolean; b: boolean }
  me: 'a' | 'b' | null // which of the two is holding this device
  imported: { a: string | null; b: string | null } // ISO time a partner's choices were imported
  notes: Record<string, string>
  compare: string[]
  duels: Duel[]
  cut: string[] // properties removed from the head-to-head pool
  routeChoice: Record<string, string>
  edition: string
  view: 'grid' | 'list' | 'map'
  seen: string[] // places opened at least once
  v: number
}

export const initialState: State = {
  settings: defaultSettings,
  weights: defaultWeights,
  favourites: [],
  ratings: { us: {}, a: {}, b: {} },
  history: { us: [], a: [], b: [] },
  names: { a: 'One of us', b: 'The other one' },
  done: { a: false, b: false },
  me: null,
  imported: { a: null, b: null },
  notes: {},
  compare: [],
  duels: [],
  cut: [],
  routeChoice: {},
  edition: 'quarterly',
  view: 'map',
  seen: [],
  v: 2,
}

/** A heart and "love it" are one thing, so favourites always follow the shared ratings. */
export function withUs(s: State, us: Record<string, Rating>, history: string[]): State {
  const loved = Object.keys(us).filter((id) => us[id] === 'love')
  const favourites = [...s.favourites.filter((id) => loved.includes(id)), ...loved.filter((id) => !s.favourites.includes(id))]
  return { ...s, favourites, ratings: { ...s.ratings, us }, history: { ...s.history, us: history } }
}

/** Bring choices saved by the first version of the site up to date without losing any. */
function upgrade(s: State, from?: number): State {
  if (from === 2) return s
  const us = { ...s.ratings.us }
  s.favourites.forEach((id) => { us[id] = 'love' })
  return { ...withUs(s, us, [...s.history.us, ...s.favourites.filter((id) => !s.history.us.includes(id))]), view: 'map', v: 2 }
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return initialState
    const saved = JSON.parse(raw) as Partial<State>
    return upgrade({
      ...initialState,
      ...saved,
      settings: { ...defaultSettings, ...saved.settings, fuelEU: { ...defaultSettings.fuelEU, ...saved.settings?.fuelEU } },
      weights: { ...defaultWeights, ...saved.weights },
      ratings: { ...initialState.ratings, ...saved.ratings },
      history: { ...initialState.history, ...saved.history },
      names: { ...initialState.names, ...saved.names },
      done: { ...initialState.done, ...saved.done },
      imported: { ...initialState.imported, ...saved.imported },
    }, saved.v)
  } catch {
    return initialState
  }
}

let state: State = typeof localStorage === 'undefined' ? initialState : load()
const listeners = new Set<() => void>()

function emit() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage full or blocked: keep working in memory */
  }
  listeners.forEach((l) => l())
}

export function setState(update: (s: State) => State) {
  state = update(state)
  emit()
}

/** Run something after every change made on this device or in another tab. */
export function onChange(f: () => void) {
  listeners.add(f)
}

export function getState() {
  return state
}

if (typeof window !== 'undefined') {
  // Keep two tabs of the same browser in step.
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      state = load()
      listeners.forEach((l) => l())
    }
  })
}

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => selector(state),
  )
}

// ── Actions ──────────────────────────────────────────────────────────────────────────
export const actions = {
  toggleFavourite(id: string) {
    if (state.favourites.includes(id)) actions.unrate('us', id)
    else actions.rate('us', id, 'love')
  },
  addFavourite(id: string) {
    if (!state.favourites.includes(id)) actions.rate('us', id, 'love')
  },
  see(id: string) {
    if (!state.seen.includes(id)) setState((s) => ({ ...s, seen: [...s.seen, id] }))
  },
  rate(who: Who, id: string, rating: Rating) {
    setState((s) => {
      const next = { ...s.ratings[who], [id]: rating }
      const history = [...s.history[who].filter((x) => x !== id), id]
      return who === 'us' ? withUs(s, next, history) : { ...s, ratings: { ...s.ratings, [who]: next }, history: { ...s.history, [who]: history } }
    })
  },
  unrate(who: Who, id: string) {
    setState((s) => {
      const next = { ...s.ratings[who] }
      delete next[id]
      const history = s.history[who].filter((x) => x !== id)
      return who === 'us' ? withUs(s, next, history) : { ...s, ratings: { ...s.ratings, [who]: next }, history: { ...s.history, [who]: history } }
    })
  },
  undo(who: Who) {
    const last = state.history[who][state.history[who].length - 1]
    if (last) actions.unrate(who, last)
    return last
  },
  resetRatings(who: Who) {
    if (who === 'us') return setState((s) => withUs(s, {}, []))
    setState((s) => ({
      ...s,
      ratings: { ...s.ratings, [who]: {} },
      history: { ...s.history, [who]: [] },
      done: { ...s.done, [who]: false },
      imported: { ...s.imported, [who]: null },
    }))
  },
  setDone(who: 'a' | 'b', done: boolean) {
    setState((s) => ({ ...s, done: { ...s.done, [who]: done } }))
  },
  setMe(who: 'a' | 'b' | null) {
    setState((s) => ({ ...s, me: who }))
  },
  setName(who: 'a' | 'b', name: string) {
    setState((s) => ({ ...s, names: { ...s.names, [who]: name } }))
  },
  setNote(id: string, note: string) {
    setState((s) => ({ ...s, notes: { ...s.notes, [id]: note } }))
  },
  toggleCompare(id: string) {
    setState((s) => {
      if (s.compare.includes(id)) return { ...s, compare: s.compare.filter((x) => x !== id) }
      if (s.compare.length >= 4) return s
      return { ...s, compare: [...s.compare, id] }
    })
  },
  setCompare(ids: string[]) {
    setState((s) => ({ ...s, compare: ids.slice(0, 4) }))
  },
  setSettings(patch: Partial<Settings>) {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }))
  },
  resetSettings() {
    setState((s) => ({ ...s, settings: defaultSettings }))
  },
  setWeights(patch: Partial<Weights>) {
    setState((s) => ({ ...s, weights: { ...s.weights, ...patch } }))
  },
  resetWeights() {
    setState((s) => ({ ...s, weights: defaultWeights }))
  },
  setRoute(id: string, crossing: string | null) {
    setState((s) => {
      const next = { ...s.routeChoice }
      if (crossing) next[id] = crossing
      else delete next[id]
      return { ...s, routeChoice: next }
    })
  },
  duel(a: string, b: string, winner: string) {
    setState((s) => ({ ...s, duels: [...s.duels, { a, b, winner }] }))
  },
  undoDuel() {
    setState((s) => ({ ...s, duels: s.duels.slice(0, -1) }))
  },
  resetDuels() {
    setState((s) => ({ ...s, duels: [], cut: [] }))
  },
  setCut(ids: string[]) {
    setState((s) => ({ ...s, cut: ids }))
  },
  setEdition(edition: string) {
    setState((s) => ({ ...s, edition }))
  },
  setView(view: State['view']) {
    setState((s) => ({ ...s, view }))
  },
  importAll(next: State) {
    setState(() => upgrade({ ...initialState, ...next }, next.v))
  },
  clearEverything() {
    setState(() => initialState)
  },
}

// ── Sharing between two phones ────────────────────────────────────────────────────────
// A share is a small JSON object, base64url-encoded so it fits in a link or a message.
export interface Share {
  v: 1
  who: 'a' | 'b'
  name: string
  ratings: Record<string, Rating>
  favourites?: string[]
  notes?: Record<string, string>
  at: string
}

// Ids are shortened to a five-character hash so a full set of choices stays a sendable link.
export function hashId(id: string) {
  let h = 2166136261
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619)
  return (h >>> 0).toString(36).padStart(7, '0').slice(-5)
}
const idByHash = new Map((propertiesJson as { id: string }[]).map((p) => [hashId(p.id), p.id]))

const short: Record<Rating, string> = { love: 'l', maybe: 'm', pass: 'p' }
const long: Record<string, Rating> = { l: 'love', m: 'maybe', p: 'pass' }

function b64encode(text: string) {
  const bytes = new TextEncoder().encode(text)
  let bin = ''
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function b64decode(code: string) {
  const padded = code.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((code.length + 3) % 4)
  const bin = atob(padded)
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export function encodeShare(who: 'a' | 'b', includeExtras = false): string {
  const s = state
  const compact = Object.entries(s.ratings[who])
    .map(([id, r]) => `${hashId(id)}${short[r]}`)
    .join('')
  const payload: Record<string, unknown> = { v: 1, w: who, n: s.names[who], r: compact, t: new Date().toISOString() }
  if (includeExtras) {
    payload.f = s.favourites
    payload.o = s.notes
  }
  return b64encode(JSON.stringify(payload))
}

export function decodeShare(code: string): Share | null {
  try {
    const cleaned = code.trim().replace(/^.*[#?&]share=/, '').split('&')[0]
    const raw = JSON.parse(b64decode(cleaned))
    if (raw.v !== 1 || (raw.w !== 'a' && raw.w !== 'b')) return null
    const ratings: Record<string, Rating> = {}
    for (const [, hash, r] of String(raw.r || '').matchAll(/([0-9a-z]{5})([lmp])/g)) {
      const id = idByHash.get(hash)
      if (id) ratings[id] = long[r]
    }
    return { v: 1, who: raw.w, name: String(raw.n || ''), ratings, favourites: raw.f, notes: raw.o, at: String(raw.t || '') }
  } catch {
    return null
  }
}

/** Store a partner's choices in the given slot and mark them complete. */
export function applyShare(share: Share, slot: 'a' | 'b') {
  share.favourites?.forEach((id) => actions.addFavourite(id))
  setState((s) => ({
    ...s,
    ratings: { ...s.ratings, [slot]: share.ratings },
    history: { ...s.history, [slot]: Object.keys(share.ratings) },
    names: { ...s.names, [slot]: share.name || s.names[slot] },
    done: { ...s.done, [slot]: true },
    imported: { ...s.imported, [slot]: new Date().toISOString() },
    notes: share.notes ? { ...share.notes, ...s.notes } : s.notes,
  }))
}

export function shareUrl(code: string) {
  const base = window.location.href.split('#')[0]
  return `${base}#/couples?share=${code}`
}
