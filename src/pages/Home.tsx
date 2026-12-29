import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { byId, collections, meta, useRows, type Row } from '../lib/data'
import { transport } from '../lib/calc'
import { checkedAt, gbp, hm } from '../lib/format'
import { resetFilters } from '../lib/filters'
import { actions, useStore } from '../lib/store'
import { Card, Photo } from '../components/ui'

/** Every place plotted by how long it takes and what it costs. The quickest way to see the trade-off. */
function Field({ rows }: { rows: Row[] }) {
  const nav = useNavigate()
  const [hot, setHot] = useState<Row | null>(null)
  const softMax = useStore((s) => s.settings.softMax)
  const W = 1000, H = 420, L = 46, B = 34
  const maxH = Math.max(8.5, Math.ceil((Math.max(...rows.map((r) => r.plan.out.elapsedMin)) / 60) * 2) / 2)
  const maxP = Math.max(650, ...rows.map((r) => r.plan.total)) + 20
  const x = (m: number) => L + ((W - L - 20) * m) / 60 / maxH
  const y = (t: number) => H - B - ((H - B - 14) * (t - 200)) / (maxP - 200)
  return (
    <div className="field-plot">
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Every place by journey time and total trip cost">
        {[2, 4, 6, 8].map((h) => <g key={h}><line x1={x(h * 60)} x2={x(h * 60)} y1={10} y2={H - B} className="grid-l" /><text x={x(h * 60)} y={H - 10} textAnchor="middle">{h} hours</text></g>)}
        {[300, 400, 500, 600].map((t) => <g key={t}><line x1={L} x2={W - 20} y1={y(t)} y2={y(t)} className="grid-l" /><text x={0} y={y(t) + 4}>£{t}</text></g>)}
        <line x1={L} x2={W - 20} y1={y(softMax)} y2={y(softMax)} className="cap" />
        <text x={W - 22} y={y(softMax) - 7} textAnchor="end">your maximum, {gbp(softMax)}</text>
        {rows.map((r) => (
          <circle key={r.p.id} cx={x(r.plan.out.elapsedMin)} cy={y(r.plan.total)} r={hot === r ? 11 : 7.5} className={r.p.country === 'GB' ? 'uk' : 'eu'} tabIndex={0} role="link"
            aria-label={`${r.p.name}: ${gbp(r.plan.total)}, ${hm(r.plan.out.elapsedMin)}`}
            onMouseEnter={() => setHot(r)} onFocus={() => setHot(r)} onClick={() => nav(`/stay/${r.p.id}`)} onKeyDown={(e) => e.key === 'Enter' && nav(`/stay/${r.p.id}`)} />
        ))}
      </svg>
      <p className="field-read num" aria-live="polite">
        {hot ? <><Link to={`/stay/${hot.p.id}`}>{hot.p.name}</Link>, {hot.p.locality}. {gbp(hot.plan.total)} all in, {hm(hot.plan.out.elapsedMin)} door to door.</> : <><i className="uk" />United Kingdom <i className="eu" />Across the Channel. Point at a dot, or tap one to open it.</>}
      </p>
    </div>
  )
}

export default function Home() {
  const { rows, map } = useRows()
  const nav = useNavigate()
  const favs = useStore((s) => s.favourites)
  const settings = useStore((s) => s.settings)
  const live = rows.filter((r) => r.rank > 0)
  const award = (k: string) => meta.awards.find((a) => a.key === k)!
  const lead = map.get(award('retreat').id)!
  const picks = ['overall', 'romantic', 'europe', 'uk', 'cabin'].map((k) => ({ a: award(k), r: map.get(award(k).id)! })).filter((x) => x.r)
  const [over, setOver] = useState(collections[0].slug)
  const colls = useMemo(() => collections.map((c) => ({ c, list: live.filter(c.test).sort((a, b) => a.rank - b.rank) })), [live])
  const shown = colls.find((x) => x.c.slug === over)!
  const where = (['GB', 'FR', 'BE', 'NL'] as const).map((c) => ({ c, list: live.filter((r) => r.p.country === c) }))
  const names = { GB: 'England and Wales', FR: 'Northern France', BE: 'Belgium', NL: 'The Netherlands' }
  useEffect(() => { document.title = 'Somewhere for Two' }, [])
  const go = (patch: Parameters<typeof resetFilters>[0], view: 'grid' | 'list' | 'map' = 'map') => { resetFilters(patch); actions.setView(view); nav('/places') }

  return (
    <>
      <section className="hero wrap">
        <div className="hero-copy">
          <h1>Somewhere for Two</h1>
          <p className="lede">Two nights. One road trip. A new year.</p>
          <p className="hero-facts num">
            Leave Islington on Thursday 31 December 2026, home on Saturday 2 January. {meta.counts.collection} places that were free for both nights when we checked, each with the full cost of getting there. Around {gbp(settings.budget)} for everything but dinner.
          </p>
          <div className="row">
            <Link className="btn solid" to="/places" onClick={() => { resetFilters(); actions.setView('map') }}>See all {meta.counts.collection} on the map</Link>
            <Link className="btn" to="/decide">Decide one by one</Link>
            <Link className="btn" to="/spin">Spin the wheel</Link>
          </div>
        </div>
        <Link to={`/stay/${lead.p.id}`} className="hero-pic">
          <Photo p={lead.p} w={window.innerWidth < 700 ? 720 : 1200} eager />
          <span className="cap-line num">{lead.p.name}, {lead.p.locality}. {gbp(lead.plan.total)} for the whole trip, {hm(lead.plan.out.elapsedMin)} away.</span>
        </Link>
      </section>

      <section className="wrap quick" aria-label="Quick filters">
        <div className="scroll-x">
          <button className="chip" onClick={() => go({ hotTub: true })}>Private hot tub</button>
          <button className="chip" onClick={() => go({ fireplace: true })}>Fire or stove</button>
          <button className="chip" onClick={() => go({ entire: true })}>Whole place to ourselves</button>
          <button className="chip" onClick={() => go({ maxTotal: 400 })}>Under £400 all in</button>
          <button className="chip" onClick={() => go({ maxDoorHours: 3 })}>Within three hours</button>
          <button className="chip" onClick={() => go({ where: 'europe' })}>Across the Channel</button>
          <button className="chip" onClick={() => go({ bathtub: true })}>A proper bath</button>
          <button className="chip" onClick={() => go({ fireworks: true })}>Fireworks possible</button>
        </div>
      </section>

      <section className="wrap section">
        <div className="split-head">
          <h2>How far, for how much?</h2>
          <p className="muted">Total trip cost against true door-to-door time, with ferries, waiting and stops counted. Lower and further left is easier.</p>
        </div>
        <Field rows={live} />
      </section>

      <section className="wrap section">
        <div className="split-head"><h2>Start with these</h2><Link className="link" to="/guide">All fifteen of our picks <ArrowRight size={16} /></Link></div>
        <div className="picks">
          {picks.map(({ a, r }, i) => (
            <div key={a.key} className={`pick p${i}`}>
              <p className="pick-why"><strong>{a.title}.</strong> {a.reason}</p>
              <Card row={r} />
            </div>
          ))}
        </div>
      </section>

      <section className="section band">
        <div className="wrap index">
          <div className="index-pic">
            {shown.list[0] && <Link to={`/places?c=${shown.c.slug}`} aria-label={`Open ${shown.c.title}`}><Photo key={shown.list[0].p.id + shown.c.slug} p={shown.list[shown.c.slug.length % Math.min(3, shown.list.length)].p} w={720} /></Link>}
            <p className="small" style={{ marginTop: '.7rem' }}>{shown.c.line}</p>
          </div>
          <div>
            <h2 className="sr">Collections</h2>
            <ul className="index-list">
              {colls.map(({ c, list }) => (
                <li key={c.slug}><Link to={`/places?c=${c.slug}`} onMouseEnter={() => setOver(c.slug)} onFocus={() => setOver(c.slug)}><span>{c.title}</span><span className="num">{list.length}</span></Link></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="split-head"><h2>Which way out of London?</h2><button className="link" onClick={() => go({}, 'map')}>Open the map <ArrowRight size={16} /></button></div>
        <div className="where">
          {where.filter((w) => w.list.length).map(({ c, list }) => {
            const best = [...list].sort((a, b) => a.rank - b.rank)[c === 'GB' ? 3 : 0]
            const cheap = Math.min(...list.map((r) => r.plan.total)), near = Math.min(...list.map((r) => r.plan.out.elapsedMin))
            return (
              <button key={c} onClick={() => go({ countries: [c] })}>
                <Photo p={best.p} w={720} />
                <h3>{names[c]}</h3>
                <p className="small muted num">{list.length} {list.length === 1 ? 'place' : 'places'}, from {gbp(cheap)} all in and {hm(near)} door to door</p>
              </button>
            )
          })}
        </div>
      </section>

      <section className="wrap section modes">
        <div><h3>Decide together, separately</h3><p>Rate every place on your own phones. Nobody sees the other's answers until you have both finished.</p><Link className="link" to="/couples">Start couples mode</Link></div>
        <div><h3>Put two side by side</h3><p>Choose between pairs of your favourites until one is left standing.</p><Link className="link" to="/head-to-head">Go head to head</Link></div>
        <div><h3>{favs.length ? `Your shortlist has ${favs.length}` : 'Keep a shortlist'}</h3><p>{favs.length ? favs.slice(0, 3).map((f) => byId.get(f)?.name).filter(Boolean).join(', ') + (favs.length > 3 ? ' and more.' : '.') : 'Tap the heart on anything you like and it will wait for you here.'}</p><Link className="link" to="/shortlist">Open the shortlist</Link></div>
      </section>
      <p className="wrap small muted" style={{ marginTop: '3rem' }}>Availability and prices read on {checkedAt(meta.builtAt).split(',')[0]}; ferry fares {checkedAt(transport.checkedAt)}. New Year rooms go quickly, so always confirm on the booking page.</p>
    </>
  )
}
