import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useRows, type Row } from '../lib/data'
import { nextPair, pool, rating } from '../lib/duels'
import { featureLabels, gbp, hm, miles, review } from '../lib/format'
import { actions, useStore } from '../lib/store'
import { PageHead, Photo, places } from '../components/ui'

const STAGES = [20, 10, 5, 3, 1]

function Side({ row, onPick }: { row: Row; onPick: () => void }) {
  const { p, plan: pl } = row
  return (
    <div className="duel-side">
      <button className="duel-pic" onClick={onPick} aria-label={`Choose ${p.name}`}><Photo key={p.id} p={p} w={1200} eager /></button>
      <h2>{p.name}</h2>
      <p className="muted">{p.locality}, {p.region}</p>
      <div className="figs num"><div><b>{gbp(pl.total)}</b><span>whole trip</span></div><div><b>{hm(pl.out.elapsedMin)}</b><span>door to door</span></div><div><b>{miles(pl.out.roadKm)}</b><span>road miles</span></div></div>
      <dl className="duel-facts small">
        <dt>Quality</dt><dd>{p.assessment.quality}/10 from us, guests {review(p) ?? 'no score'}</dd>
        <dt>Comforts</dt><dd>{featureLabels(p, 4).join(', ') || 'Nothing special listed'}</dd>
        <dt>Privacy</dt><dd>{p.privacy}</dd>
        <dt>Nearby</dt><dd>{p.nearby.slice(0, 2).map((n) => n.name).join(', ') || 'Not researched'}</dd>
        <dt>For</dt><dd>{p.whyGo[0]}</dd>
        <dt>Against</dt><dd>{p.drawbacks[0]}</dd>
      </dl>
      <div className="row"><button className="btn solid" onClick={onPick}>This one</button><Link className="link small" to={`/stay/${p.id}`}>Full details</Link></div>
    </div>
  )
}

export default function HeadToHead() {
  const { map, rows } = useRows()
  const s = useStore((x) => x)
  const own = useMemo(() => pool(s).filter((id) => map.has(id)), [s, map])
  const borrowed = own.length < 2
  const all = borrowed ? rows.filter((r) => r.rank > 0 && r.rank <= 10).map((r) => r.p.id) : own
  const alive = all.filter((id) => !s.cut.includes(id))
  const e = rating(all, s.duels, (id) => map.get(id)!.score.total)
  const order = [...alive].sort((a, b) => e.get(b)! - e.get(a)!)
  const pair = nextPair(order, s.duels, e)
  const target = STAGES.find((n) => n < order.length)
  const met = s.duels.filter((d) => alive.includes(d.a) && alive.includes(d.b)).length
  const winner = order.length === 1 ? map.get(order[0]) : null

  return (
    <>
      <PageHead title={winner ? 'You have a winner' : 'Which would you rather?'}>{winner ? 'Now book it before somebody else does.' : borrowed ? 'You need at least two favourites, so we are starting you off with our ten highest scores.' : `${places(order.length)} still standing. Pick the one you would be sorrier to lose.`}</PageHead>
      <div className="wrap">
        <ol className="stages num" aria-label="Stages">{[Math.max(all.length, order.length), ...STAGES.filter((n) => n < all.length)].map((n) => <li key={n} className={order.length <= n ? 'past' : ''}>{n}</li>)}</ol>
        {winner ? (
          <div className="stay-grid"><div className="stack"><Link to={`/stay/${winner.p.id}`}><Photo p={winner.p} w={1200} /></Link></div>
            <div className="stack"><h2>{winner.p.name}</h2><p>{winner.p.distinctive}</p><p className="num">{gbp(winner.plan.total)} all in, {hm(winner.plan.out.elapsedMin)} door to door.</p><a className="btn solid" href={winner.p.booking.url} target="_blank" rel="noreferrer">Check it on {winner.p.booking.platform}</a><Link className="link" to="/shortlist">See your two-night plan</Link></div></div>
        ) : pair ? (
          <div className="duel">{pair.map((id, i) => <Side key={id} row={map.get(id)!} onPick={() => actions.duel(pair[0], pair[1], pair[i])} />)}</div>
        ) : order.length > 1 ? <p className="notice">You have compared every pair. Trim the list below to move on.</p> : <p className="notice">Bring at least two places back to carry on.</p>}

        <div className="row" style={{ marginTop: '2rem' }}>
          <button className="btn quiet" disabled={!s.duels.length} onClick={actions.undoDuel}>Undo last choice</button>
          {target != null && <button className="btn" onClick={() => actions.setCut([...s.cut, ...order.slice(target)])}>{target === 1 ? `Crown ${map.get(order[0])!.p.name}` : `Keep the top ${target}, drop the rest`}</button>}
          {(s.duels.length > 0 || s.cut.length > 0) && <button className="link" onClick={actions.resetDuels}>Start again</button>}
          <span className="small muted">{met} {met === 1 ? 'choice' : 'choices'} made between these. More choices make a fairer order.</span>
        </div>

        <section className="section">
          <h2>The order so far</h2>
          <ol className="ladder">{order.map((id, i) => { const r = map.get(id)!; return (
            <li key={id}><span className="num pos">{i + 1}</span><Link to={`/stay/${id}`}>{r.p.name}</Link><span className="num muted small">{gbp(r.plan.total)}, {hm(r.plan.out.elapsedMin)}</span><button className="link small" disabled={order.length < 2} onClick={() => actions.setCut([...s.cut, id])}>Drop</button></li>) })}</ol>
          {s.cut.filter((id) => all.includes(id)).length > 0 && <details style={{ marginTop: '1.5rem' }}><summary>Dropped along the way</summary><ol className="ladder">{s.cut.filter((id) => all.includes(id)).map((id) => <li key={id}><span /><Link to={`/stay/${id}`}>{map.get(id)!.p.name}</Link><span /><button className="link small" onClick={() => actions.setCut(s.cut.filter((x) => x !== id))}>Bring back</button></li>)}</ol></details>}
        </section>
      </div>
    </>
  )
}
