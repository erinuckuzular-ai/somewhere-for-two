import type { Duel, State } from './store'

/** Everything either of you likes, before any cuts. */
export function pool(s: State): string[] {
  const ids = new Set(s.favourites)
  ;(['us', 'a', 'b'] as const).forEach((w) => {
    if (w !== 'us' && !(s.done.a && s.done.b)) return // keep sealed answers sealed
    Object.entries(s.ratings[w]).forEach(([id, r]) => r !== 'pass' && ids.add(id))
  })
  return [...ids]
}

/** Simple Elo from the choices made so far. Starting order is the site's own score. */
export function rating(ids: string[], duels: Duel[], seed: (id: string) => number) {
  const e = new Map(ids.map((id) => [id, 1000 + seed(id)]))
  for (const d of duels) {
    if (!e.has(d.a) || !e.has(d.b)) continue
    const a = e.get(d.a)!, b = e.get(d.b)!
    const pa = 1 / (1 + 10 ** ((b - a) / 400))
    const won = d.winner === d.a ? 1 : 0
    e.set(d.a, a + 48 * (won - pa))
    e.set(d.b, b - 48 * (won - pa))
  }
  return e
}

/** The closest pair that has not met yet, preferring places with the fewest meetings. */
export function nextPair(order: string[], duels: Duel[], e: Map<string, number>): [string, string] | null {
  const met = new Set(duels.map((d) => [d.a, d.b].sort().join('|')))
  const n = (id: string) => duels.filter((d) => d.a === id || d.b === id).length
  let best: [string, string] | null = null
  let score = Infinity
  for (let i = 0; i < order.length; i++)
    for (let j = i + 1; j < order.length; j++) {
      if (met.has([order[i], order[j]].sort().join('|'))) continue
      const s = (n(order[i]) + n(order[j])) * 40 + Math.abs(e.get(order[i])! - e.get(order[j])!)
      if (s < score) { score = s; best = [order[i], order[j]] }
    }
  return best
}
