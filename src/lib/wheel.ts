// The wheel's verdict is binding, so it is saved the moment the wheel starts, before anyone sees where it stops.
// It is kept with the notes under its own key, which means a shared list carries it to the other phone too.
import { actions, useStore } from './store'

const KEY = 'the-wheel'
/** The most a whole trip can cost, in pounds, to go on the wheel: under £400 in the UK, up to £450 abroad. */
export const UK = 400
export const ABROAD = 450
export const affordable = (country: string, total: number) => (country === 'GB' ? total < UK : Math.round(total) <= ABROAD)
const RULE = `${UK}/${ABROAD}`
export interface Verdict { id: string | null; at: string; gone: string[] }

function parse(raw: string | undefined): Verdict {
  try {
    const v = JSON.parse(raw || '{}') as Partial<Verdict> & { rule?: string }
    // A spin made under a different price rule no longer counts.
    return { id: typeof v.id === 'string' && v.rule === RULE ? v.id : null, at: String(v.at ?? ''), gone: Array.isArray(v.gone) ? v.gone.filter((x) => typeof x === 'string') : [] }
  } catch { return { id: null, at: '', gone: [] } }
}

export function useVerdict() {
  const raw = useStore((s) => s.notes[KEY])
  const v = parse(raw)
  const save = (next: Verdict) => actions.setNote(KEY, JSON.stringify({ ...next, rule: RULE }))
  return {
    ...v,
    decide: (id: string) => save({ id, at: new Date().toISOString(), gone: v.gone }),
    soldOut: () => save({ id: null, at: '', gone: v.id ? [...v.gone, v.id].slice(-20) : v.gone }),
  }
}

/** An even random whole number from 0 to n - 1. */
export function pick(n: number) {
  const limit = Math.floor(2 ** 32 / n) * n
  const buf = new Uint32Array(1)
  do crypto.getRandomValues(buf); while (buf[0] >= limit)
  return buf[0] % n
}

/** A fair random handful from a list. */
export function handful<T>(list: T[], n: number) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) { const j = pick(i + 1); [a[i], a[j]] = [a[j], a[i]] }
  return a.slice(0, n)
}
