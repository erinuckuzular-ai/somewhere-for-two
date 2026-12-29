// The wheel's verdict is binding, so it is saved the moment the wheel starts, before anyone sees where it stops.
// It is kept with the notes under its own key, which means a shared list carries it to the other phone too.
import { actions, useStore } from './store'

const KEY = 'the-wheel'
export interface Verdict { id: string | null; at: string; gone: string[] }

function parse(raw: string | undefined): Verdict {
  try {
    const v = JSON.parse(raw || '{}') as Partial<Verdict>
    return { id: typeof v.id === 'string' ? v.id : null, at: String(v.at ?? ''), gone: Array.isArray(v.gone) ? v.gone.filter((x) => typeof x === 'string') : [] }
  } catch { return { id: null, at: '', gone: [] } }
}

export function useVerdict() {
  const raw = useStore((s) => s.notes[KEY])
  const v = parse(raw)
  const save = (next: Verdict) => actions.setNote(KEY, JSON.stringify(next))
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
