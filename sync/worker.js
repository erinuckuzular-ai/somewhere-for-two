// Shared list for Somewhere for Two. Holds Love / Maybe / No marks and notes, nothing else.
// Whoever knows the long random list code in the private link can read and change that list.
const ORIGINS = ['https://erinuckuzular-ai.github.io', 'http://localhost:5199', 'http://localhost:4173']
const MAX_ROWS = 1200
const RATINGS = new Set(['', 'love', 'maybe', 'pass'])

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || ''
    const cors = {
      'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400', Vary: 'Origin', 'Cache-Control': 'no-store',
    }
    const reply = (body, status = 200) => Response.json(body, { status, headers: cors })
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
    if (req.method !== 'POST') return reply({ error: 'Not found' }, 404)
    try {
      const text = await req.text()
      if (text.length > 200000) return reply({ error: 'Too large' }, 413)
      const { list, set = [] } = JSON.parse(text)
      if (!/^[A-Za-z0-9_-]{22,64}$/.test(list || '') || !Array.isArray(set) || set.length > 400) return reply({ error: 'Bad request' }, 400)
      const now = Date.now()
      const ok = set.every((e) => e && (e.k === 'r' || e.k === 'n') && /^[a-z0-9-]{1,90}$/.test(e.i) && typeof e.v === 'string' &&
        (e.k === 'r' ? RATINGS.has(e.v) : e.v.length <= 2000) && Number.isFinite(e.t))
      if (!ok) return reply({ error: 'Bad request' }, 400)
      if (set.length) {
        const { n } = await env.DB.prepare('SELECT COUNT(*) n FROM marks WHERE list = ?').bind(list).first()
        if (n + set.length > MAX_ROWS) return reply({ error: 'List is full' }, 409)
        const put = env.DB.prepare('INSERT INTO marks (list, k, i, v, t) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT (list, k, i) DO UPDATE SET v = excluded.v, t = excluded.t WHERE excluded.t >= marks.t')
        await env.DB.batch(set.map((e) => put.bind(list, e.k, e.i, e.v, Math.min(e.t, now))))
      }
      const { results } = await env.DB.prepare('SELECT k, i, v, t FROM marks WHERE list = ?').bind(list).all()
      return reply({ now, marks: results })
    } catch {
      return reply({ error: 'Something went wrong' }, 500)
    }
  },
}
