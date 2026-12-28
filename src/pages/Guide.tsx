import { Link } from 'react-router-dom'
import { beyondList, meta, unverifiedList, useRows } from '../lib/data'
import { transport } from '../lib/calc'
import { checkedAt, gbp, hm } from '../lib/format'
import { Card, PageHead, Photo } from '../components/ui'

export default function Guide() {
  const { map } = useRows()
  const r = transport.rules
  const c = meta.counts
  return (
    <>
      <PageHead title="Our picks, and how we chose">Fifteen places we'd send you to first, what to know before you drive, and what we couldn't find out.</PageHead>
      <section className="wrap awards">{meta.awards.map((a) => { const x = map.get(a.id)!; return (
        <Link key={a.key} to={`/stay/${a.id}`} className="award"><Photo p={x.p} w={480} /><div><h3>{a.title}</h3><p><strong>{x.p.name}</strong>, <span className="num">{gbp(x.plan.total)}, {hm(x.plan.out.elapsedMin)}</span></p><p className="small muted">{a.reason}</p></div></Link>) })}</section>

      <section className="wrap section cols">
        <div><h2>Before you drive</h2></div>
        <div className="stack" style={{ '--s': '1.2rem' } as React.CSSProperties}>
          <details open><summary>What the roads will be like</summary><ul className="plain">{r.traffic.map((t) => <li key={t.corridor}><strong>{t.corridor}.</strong> {t.expectation}</li>)}</ul></details>
          <details><summary>What to carry abroad</summary><ul className="plain">{r.documents.map((d) => <li key={d}>{d}</li>)}{r.winter.map((w) => <li key={w.country}><strong>{w.country}.</strong> {w.compulsoryKit} {w.winterTyres}</li>)}</ul></details>
          <details><summary>Low-emission zones</summary><ul className="plain">{r.lez.map((z) => <li key={z.zone}><strong>{z.zone}.</strong> {z.requirement} {z.applies}</li>)}</ul></details>
          <details><summary>Fireworks: what's allowed</summary><ul className="plain">{r.fireworks.map((f) => <li key={f.country}><strong>{f.country}.</strong> {f.rule} {f.source.startsWith('http') && <a href={f.source} target="_blank" rel="noreferrer">Source</a>}</li>)}</ul></details>
          <details><summary>At the port</summary><ul className="plain">{r.disruption.map((d) => <li key={d.topic}><strong>{d.topic}.</strong> {d.detail}</li>)}</ul></details>
        </div>
      </section>

      <section className="wrap section cols">
        <div><h2>How we chose</h2></div>
        <div className="prose">
          <p>We confirmed {c.verifiedTotal} places as bookable for both nights, for two people, at a final price. The best {c.collection} are in the collection: {c.uk} in the UK and {c.europe} across the Channel. {c.stretch === 1 ? 'One is' : `${c.stretch} are`} over £550 and marked as a stretch.</p>
          <p>Each score out of 100 blends seven things: quality 25%, romance and privacy 20%, value 20%, wellness 15%, surroundings 10%, journey 5% and New Year's Eve 5%. It is our opinion. You can <Link to="/budget">change the balance</Link>.</p>
          <p>Journeys count everything: the drive to the port, check-in, the crossing, getting off, the drive on the other side and a rest every couple of hours.</p>
          <h3 style={{ marginTop: '1.8rem' }}>What New Year had already taken</h3><ul className="dots">{meta.shortfall.map((x) => <li key={x}>{x}</li>)}</ul>
          <h3 style={{ marginTop: '1.8rem' }}>What to double-check</h3><ul className="dots">{meta.limitations.map((x) => <li key={x}>{x}</li>)}</ul>
          <details style={{ marginTop: '1.5rem' }}><summary>Transport details we could not verify</summary><ul className="dots small">{r.unverified.map((x) => <li key={x}>{x}</li>)}</ul></details>
          <p className="small muted">Dataset built {checkedAt(meta.builtAt)}.</p>
        </div>
      </section>

      <section className="wrap section"><h2>Lovely, but too far</h2><p className="muted" style={{ margin: '.8rem 0 2rem' }}>Free for both nights, but past eight hours door to door. Kept apart so you can overrule us.</p><div className="grid">{beyondList.map((p) => <Card key={p.id} row={map.get(p.id)!} />)}</div></section>
      <section className="wrap section"><h2>Worth a phone call</h2><p className="muted" style={{ margin: '.8rem 0 2rem' }}>We could not confirm these for your exact dates and price. They are not counted in the {c.collection}.</p><div className="grid">{unverifiedList.map((p) => <Card key={p.id} row={map.get(p.id)!} />)}</div></section>
    </>
  )
}
