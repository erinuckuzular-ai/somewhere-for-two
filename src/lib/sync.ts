// Keeps "us" (Love / Maybe / No) and notes the same on both phones through a small shared list.
// The list is found by a long random code in a private link; the code is never part of this repository.
// What each of you answers in Couples mode is not sent here, so it stays sealed.
import { useSyncExternalStore } from 'react'
import { getState, onChange, setState, withUs } from './store'
import type { Rating } from './types'

const API = 'https://somewhere-for-two.erinuckuzular.workers.dev'
const KEY = 'somewhere-for-two:shared'
const CODE = /^[A-Za-z0-9_-]{22,64}$/
const EVERY = 5000

type Flat = Record<string, string> // 'r:<id>' -> rating, 'n:<id>' -> note
interface Saved { list: string; synced: Flat; dirty: Record<string, number>; joined: boolean }
interface Mark { k: string; i: string; v: string; t: number }
export type SyncStatus = 'off' | 'ok' | 'waiting' | 'offline'

let status: SyncStatus = 'off'
const subs = new Set<() => void>()
const tell = (s: SyncStatus) => { if (s !== status) { status = s; subs.forEach((f) => f()) } }

const read = (): Saved | null => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null') as Saved | null
    return s && CODE.test(s.list) ? s : null
  } catch { return null }
}
const write = (s: Saved | null) => {
  try { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY) } catch { /* storage blocked */ }
}

function flat(): Flat {
  const { ratings, notes } = getState()
  const out: Flat = {}
  Object.entries(ratings.us).forEach(([i, v]) => { out[`r:${i}`] = v })
  Object.entries(notes).forEach(([i, v]) => { if (v) out[`n:${i}`] = v.slice(0, 2000) })
  return out
}

let skew = 0
let busy = false
let again = false
let applying = false

/** Note the time of anything that differs from the last agreed version. */
function mark(s: Saved): Saved {
  const now = flat()
  const dirty: Record<string, number> = {}
  new Set([...Object.keys(now), ...Object.keys(s.synced)]).forEach((k) => {
    if ((now[k] ?? '') !== (s.synced[k] ?? '')) dirty[k] = s.dirty[k] ?? Date.now() + skew
  })
  return { ...s, dirty }
}

async function call(list: string, set: Mark[]) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ list, set }), signal: AbortSignal.timeout(12000) })
  if (!r.ok) throw new Error(String(r.status))
  const j = (await r.json()) as { now: number; marks: Mark[] }
  skew = j.now - Date.now()
  return j.marks
}

async function run() {
  if (busy) { again = true; return }
  let s = read()
  if (!s) return tell('off')
  busy = true
  try {
    // On joining, what is already on the shared list wins, and anything only this phone has is added to it.
    if (!s.joined) {
      const marks = await call(s.list, [])
      const fresh = read()
      if (!fresh || fresh.list !== s.list) return
      write(mark(absorb({ ...fresh, synced: {}, dirty: {} }, marks, {}, true)))
      s = read()!
    }
    s = mark(s)
    write(s)
    const mine = flat()
    const sent: Flat = {}
    const set = Object.entries(s.dirty).slice(0, 400).map(([k, t]) => { sent[k] = mine[k] ?? ''; return { k: k[0], i: k.slice(2), v: sent[k], t } })
    const marks = await call(s.list, set)
    const cur = read()
    if (!cur || cur.list !== s.list) return
    write(mark(absorb(cur, marks, sent, false)))
    tell('ok')
  } catch {
    tell(navigator.onLine ? 'waiting' : 'offline')
  } finally {
    busy = false
    if (again) { again = false; void run() }
  }
}

/** Take in the shared list, leaving alone anything changed here since the request was sent. */
function absorb(s: Saved, marks: Mark[], sent: Flat, first: boolean): Saved {
  const mine = flat()
  const synced: Flat = {}
  const take: Mark[] = []
  marks.forEach((m) => {
    const k = `${m.k}:${m.i}`
    const local = mine[k] ?? ''
    if (m.v) synced[k] = m.v
    const base = k in sent ? sent[k] : (s.synced[k] ?? '')
    // On joining, a place the other phone cleared earlier does not wipe this phone's own mark.
    if (first ? m.v && local !== m.v : local === base && local !== m.v) take.push(m)
  })
  if (take.length) {
    applying = true
    setState((st) => {
      const us = { ...st.ratings.us }
      const notes = { ...st.notes }
      let history = st.history.us
      take.forEach((m) => {
        if (m.k === 'n') { if (m.v) notes[m.i] = m.v; else delete notes[m.i]; return }
        history = history.filter((x) => x !== m.i)
        if (m.v) { us[m.i] = m.v as Rating; history = [...history, m.i] } else delete us[m.i]
      })
      return { ...withUs(st, us, history), notes }
    })
    applying = false
  }
  // Sent and unchanged since: settled. Anything else keeps the time it was made.
  const dirty = Object.fromEntries(Object.entries(s.dirty).filter(([k]) => !(k in sent) || (mine[k] ?? '') !== sent[k]))
  return { ...s, synced, dirty, joined: true }
}

let soon: ReturnType<typeof setTimeout> | undefined
export function startSync() {
  onChange(() => {
    if (applying) return
    const s = read()
    if (!s) return
    if (s.joined) write(mark(s))
    clearTimeout(soon)
    soon = setTimeout(run, 350)
  })
  setInterval(() => { if (!document.hidden) void run() }, EVERY)
  document.addEventListener('visibilitychange', () => void run())
  window.addEventListener('online', () => void run())
  void run()
}

export const sharedCode = () => read()?.list ?? null
export const validCode = (c: string) => CODE.test(c)
export const inviteUrl = (c: string) => `${window.location.href.split('#')[0]}#/join/${c}`

export function joinList(code: string) {
  if (read()?.list === code) return void run()
  write({ list: code, synced: {}, dirty: {}, joined: false })
  tell('waiting')
  subs.forEach((f) => f())
  void run()
}
export function createList() {
  const bytes = crypto.getRandomValues(new Uint8Array(24))
  const code = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_')
  joinList(code)
  return code
}
/** Stop sharing on this phone. Marks stay on both phones; they just stop following each other. */
export function leaveList() {
  write(null)
  tell('off')
  subs.forEach((f) => f())
}

const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
export const useSync = () => ({ status: useSyncExternalStore(sub, () => status), code: useSyncExternalStore(sub, sharedCode) })
