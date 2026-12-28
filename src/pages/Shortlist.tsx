import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useRows, type Row } from '../lib/data'
import { pool, rating } from '../lib/duels'
import { gbp, hm, statusLabel } from '../lib/format'
import { actions, initialState, useStore, type State } from '../lib/store'
import Sharing from '../components/Sharing'
import Itinerary from '../components/Itinerary'
import { ratingWord } from '../components/Deck'
import { copy, download, HeartButton, PageHead, Photo } from '../components/ui'

export default function Shortlist() {
  const { map } = useRows()
  const s = useStore((x) => x)
  const [msg, setMsg] = useState('')
  const file = useRef<HTMLInputElement>(null)
  const open = s.done.a && s.done.b
  const list = useMemo(() => {
    const ids = pool(s).filter((id) => map.has(id))
    const e = rating(ids, s.duels, (id) => map.get(id)!.score.total)
    return ids.map((id) => map.get(id)!).sort((a, b) => Number(s.cut.includes(a.p.id)) - Number(s.cut.includes(b.p.id)) || e.get(b.p.id)! - e.get(a.p.id)!)
  }, [s, map])
  const mutual = (id: string) => open && s.ratings.a[id] === 'love' && s.ratings.b[id] === 'love'
  const said = (r: Row) => {
    const id = r.p.id
    const out: string[] = []
    if (mutual(id)) out.push('You both love it')
    else if (open) (['a', 'b'] as const).forEach((w) => s.ratings[w][id] && out.push(`${s.names[w]}: ${ratingWord[s.ratings[w][id]].toLowerCase()}`))
    if (s.ratings.us[id]) out.push(`Together: ${ratingWord[s.ratings.us[id]].toLowerCase()}`)
    if (s.cut.includes(id)) out.push('Dropped in head to head')
    return out.join('. ')
  }
  const text = () => ['Somewhere for Two: our shortlist', '', ...list.map((r, i) => `${i + 1}. ${r.p.name}, ${r.p.locality}. ${gbp(r.plan.total)} all in, ${hm(r.plan.out.elapsedMin)} door to door. ${r.p.booking.url}${s.notes[r.p.id] ? `\n   Note: ${s.notes[r.p.id]}` : ''}`)].join('\n')
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: 'Our shortlist', text: text() }); return } catch { /* cancelled */ } }
    setMsg((await copy(text())) ? 'Copied. Paste it anywhere.' : 'Copying was blocked, so use the text file.')
  }
  const restore = async (f: File) => {
    try {
      const j = JSON.parse(await f.text()) as Partial<State>
      if (!Array.isArray(j.favourites) || !j.ratings) throw new Error('shape')
      actions.importAll({ ...initialState, ...j, v: j.v ?? 1 } as State)
      setMsg('Backup restored.')
    } catch { setMsg("That file isn't a backup from this site.") }
  }

  return (
    <>
      <PageHead title="The shortlist">{list.length ? 'Ordered by your head-to-head choices, then by our score.' : ''}</PageHead>
      <div className="wrap">
        {!list.length ? <div className="empty stack"><h2>Nothing saved yet</h2><p>Tap a heart anywhere, or say “love it” or “maybe” in decision mode, and it lands here.</p><div className="row"><Link className="btn solid" to="/decide">Decide one by one</Link><Link className="btn" to="/places">Browse the places</Link></div></div> : <>
          <div className="row" style={{ marginBottom: '2rem' }}><button className="btn solid" onClick={share}>Send as a message</button><button className="btn quiet" onClick={() => download('our-shortlist.txt', text(), 'text/plain')}>Save as text</button>{list.length > 1 && <Link className="btn quiet" to="/head-to-head">Rank head to head</Link>}</div>
          <ol className="short">{list.map((r, i) => (
            <li key={r.p.id}>
              <Link to={`/stay/${r.p.id}`} className="short-pic"><Photo p={r.p} w={480} /></Link>
              <div className="stack" style={{ '--s': '.5rem' } as React.CSSProperties}>
                <h3><span className="num muted">{i + 1}.</span> <Link to={`/stay/${r.p.id}`}>{r.p.name}</Link></h3>
                <p className="num">{r.p.price.amount == null ? 'Price on request' : `${gbp(r.plan.total)} all in`}, {hm(r.plan.out.elapsedMin)} door to door. {statusLabel[r.p.availability.status]} when checked.</p>
                {said(r) && <p className="small"><strong>{said(r)}.</strong></p>}
                <label className="field"><span className="sr">Notes on {r.p.name}</span><input value={s.notes[r.p.id] ?? ''} placeholder="Add a note" onChange={(e) => actions.setNote(r.p.id, e.target.value)} /></label>
              </div>
              <div className="short-act"><HeartButton p={r.p} className="icon-btn" /><a className="link small" href={r.p.booking.url} target="_blank" rel="noreferrer">Check on {r.p.booking.platform}</a></div>
            </li>))}</ol>
          <section className="section"><h2>Two nights, planned</h2><p className="muted" style={{ margin: '.8rem 0 2rem' }}>For the {list.length > 2 ? 'three at the top' : 'places'} of your list. Times follow the crossing and assumptions you've chosen.</p>
            {list.slice(0, 3).map((r, i) => <details key={r.p.id} open={i === 0} className="plan"><summary>{r.p.name}</summary><Itinerary row={r} /></details>)}</section>
        </>}
        {msg && <p className="notice" role="status" style={{ marginTop: '1.5rem' }}>{msg}</p>}
        <Sharing />
        <section className="section prose"><h3>Keep a backup</h3><p className="small muted">Your choices are stored in this browser, and on the shared list if you have one. Clearing your browsing data clears them here.</p><div className="row"><button className="btn quiet" onClick={() => download('somewhere-for-two-backup.json', JSON.stringify(s))}>Save a backup</button><button className="btn quiet" onClick={() => file.current?.click()}>Restore one</button></div>
          <input ref={file} hidden type="file" accept="application/json,.json" onChange={(e) => { const f = e.target.files?.[0]; if (f) restore(f); e.target.value = '' }} /></section>
      </div>
    </>
  )
}
