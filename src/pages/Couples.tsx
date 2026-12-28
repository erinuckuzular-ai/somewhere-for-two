import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { collection, useRows } from '../lib/data'
import { actions, applyShare, decodeShare, encodeShare, shareUrl, useStore, type Share } from '../lib/store'
import Sharing from '../components/Sharing'
import Deck from '../components/Deck'
import { RatedList } from './Decide'
import { Card, copy, download, PageHead } from '../components/ui'

type AB = 'a' | 'b'

/** True when somebody opens or pastes the link they sent themselves. */
const isMine = (s: Share, me: AB, mine: Record<string, string>) =>
  s.who === me && Object.keys(s.ratings).length === Object.keys(mine).length && Object.entries(s.ratings).every(([id, r]) => mine[id] === r)
const OWN = 'That is your own link. Send it to the other phone, and open theirs here.'

function Send({ who }: { who: AB }) {
  const [msg, setMsg] = useState('')
  const name = useStore((s) => s.names[who])
  const code = encodeShare(who)
  const link = shareUrl(code)
  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: 'Somewhere for Two', text: `${name} has chosen. Open this on your phone:`, url: link }); return } catch { /* cancelled: fall through to copy */ }
    }
    setMsg((await copy(link)) ? 'Link copied. Paste it into a message.' : 'Copying was blocked. Use the file instead.')
  }
  return (
    <div className="stack">
      <h3>Send your choices</h3>
      <p>The link carries your answers inside it. They stay sealed at the other end until both of you have finished.</p>
      <div className="row"><button className="btn solid" onClick={share}>Send my choices</button><button className="btn quiet" onClick={() => download(`somewhere-for-two-${who}.json`, JSON.stringify({ share: code }))}>Save as a file</button></div>
      {msg && <p role="status">{msg}</p>}
    </div>
  )
}

function Receive({ me, onGot }: { me: AB; onGot: (s: Share) => void }) {
  const [text, setText] = useState('')
  const [err, setErr] = useState('')
  const mine = useStore((s) => s.ratings[me])
  const file = useRef<HTMLInputElement>(null)
  const take = (raw: string) => {
    let code = raw
    try { code = JSON.parse(raw).share || raw } catch { /* not a file, so a link or code */ }
    const s = decodeShare(code)
    if (!s || !Object.keys(s.ratings).length) return setErr("That doesn't look like a set of choices. Copy the whole link and try again.")
    if (isMine(s, me, mine)) return setErr(OWN)
    setErr('')
    setText('')
    applyShare(s, me === 'a' ? 'b' : 'a')
    onGot(s)
  }
  return (
    <div className="stack">
      <h3>Receive theirs</h3>
      <label className="field"><span>Paste the link they sent</span><input value={text} onChange={(e) => setText(e.target.value)} /></label>
      <div className="row"><button className="btn solid" disabled={!text.trim()} onClick={() => take(text)}>Open it</button><button className="btn quiet" onClick={() => file.current?.click()}>Choose a file</button></div>
      <input ref={file} type="file" accept="application/json,.json" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) take(await f.text()); e.target.value = '' }} />
      {err && <p role="alert" className="notice warn">{err}</p>}
    </div>
  )
}

function Reveal() {
  const { map } = useRows()
  const { a, b } = useStore((s) => s.ratings)
  const names = useStore((s) => s.names)
  const ids = collection.map((p) => p.id)
  const pick = (f: (x?: string, y?: string) => boolean) => ids.filter((id) => f(a[id], b[id])).map((id) => map.get(id)!).sort((x, y) => x.rank - y.rank)
  const both = pick((x, y) => x === 'love' && y === 'love')
  const near = pick((x, y) => (x === 'love' && y === 'maybe') || (x === 'maybe' && y === 'love'))
  const split = pick((x, y) => (x === 'love' && y === 'pass') || (x === 'pass' && y === 'love'))
  const none = pick((x, y) => x === 'pass' && y === 'pass')
  const rated = ids.filter((id) => a[id] && b[id])
  const same = rated.filter((id) => a[id] === b[id]).length
  return (
    <div className="stack" style={{ '--s': '4rem' } as React.CSSProperties}>
      <section>
        <h2>{both.length ? `You both love ${both.length === 1 ? 'one place' : `${both.length} places`}` : 'No shared loves yet'}</h2>
        <p className="muted" style={{ margin: '.8rem 0 1.8rem' }}>You agreed on {same} of the {rated.length} you both rated.</p>
        {both.length ? <><div className="grid">{both.map((r) => <Card key={r.p.id} row={r} />)}</div>
          <button className="btn solid" style={{ marginTop: '2rem' }} onClick={() => both.forEach((r) => actions.addFavourite(r.p.id))}>Add all of these to the shortlist</button></> : <p>Look at the near misses below. That is usually where the answer is.</p>}
      </section>
      {near.length > 0 && <section><h2>One loves it, one could be talked round</h2><div className="grid" style={{ marginTop: '1.6rem' }}>{near.map((r) => <Card key={r.p.id} row={r} />)}</div></section>}
      {split.length > 0 && <section><h2>Where you disagree</h2><ul className="plain">{split.map((r) => <li key={r.p.id}><Link to={`/stay/${r.p.id}`}>{r.p.name}</Link>: {a[r.p.id] === 'love' ? names.a : names.b} loves it, {a[r.p.id] === 'love' ? names.b : names.a} said no.</li>)}</ul></section>}
      {none.length > 0 && <details><summary>{none.length} you both ruled out</summary><p className="small" style={{ marginTop: '.7rem' }}>{none.map((r) => r.p.name).join(', ')}.</p></details>}
    </div>
  )
}

export default function Couples() {
  const [sp, setSp] = useSearchParams()
  const { me, names, done, ratings, imported } = useStore((s) => s)
  const [got, setGot] = useState<string | null>(null)
  const [pending, setPending] = useState<Share | null>(null)
  const [bad, setBad] = useState(false)
  const [own, setOwn] = useState(false)
  const code = sp.get('share')
  useEffect(() => {
    if (!code) return
    const s = decodeShare(code)
    const ok = !!s && Object.keys(s.ratings).length > 0
    setBad(!ok)
    if (ok) setPending(s)
    setSp({}, { replace: true })
  }, [code, setSp])
  // A received link waits until we know which of the two is holding this phone.
  useEffect(() => {
    if (!pending || !me) return
    if (isMine(pending, me, ratings[me])) setOwn(true)
    else {
      applyShare(pending, me === 'a' ? 'b' : 'a')
      setGot(pending.name)
    }
    setPending(null)
  }, [pending, me, ratings])

  if (!me) {
    return (
      <>
        <PageHead title="Choose apart, decide together">Each of you rates the places on your own. Neither sees the other's answers until you have both finished.</PageHead>
        <div className="wrap stack" style={{ maxWidth: '46rem', marginInline: 0 }}>
          {pending && <p className="notice">{pending.name} has sent you their choices, sealed. Tell us who you are, then make your own.</p>}
          {bad && <p className="notice warn">That link was incomplete. Ask for it again, or paste it in once you've started.</p>}
          <h3>Who is holding this phone?</h3>
          <div className="who">
            {(['a', 'b'] as AB[]).map((w) => {
              const taken = pending?.who === w
              return (
                <div key={w} className="stack">
                  <label className="field"><span>{taken ? 'Already chosen' : w === 'a' ? 'First of you' : 'Second of you'}</span><input value={taken ? pending!.name : names[w]} disabled={taken} onChange={(e) => actions.setName(w, e.target.value)} /></label>
                  <button className="btn solid" disabled={taken} onClick={() => actions.setMe(w)}>This is me</button>
                </div>)
            })}
          </div>
          <p className="small muted">These answers live in this browser, and travel only in the link or file you choose to send.</p>
          <Sharing />
        </div>
      </>
    )
  }
  const other: AB = me === 'a' ? 'b' : 'a'
  const mine = Object.keys(ratings[me]).length
  const total = collection.length
  const reveal = done.a && done.b

  return (
    <>
      <PageHead title={reveal ? 'The big reveal' : `${names[me]}, your turn`}>{reveal ? 'Both of you have finished. Here is where you landed.' : 'Be honest. Nobody can see this yet.'}</PageHead>
      <div className="wrap">
        <div className="row between small" style={{ marginBottom: '1.6rem' }}>
          <span className="row"><span>{done[me] ? 'You have finished' : `You: ${mine} of ${total}`}</span><span>{names[other]}: {done[other] ? (imported[other] ? 'received and sealed' : 'finished') : 'not received yet'}</span></span>
          <span className="row"><button className="link" onClick={() => actions.setMe(null)}>Switch person or names</button><button className="link" onClick={() => { actions.resetRatings('a'); actions.resetRatings('b'); setGot(null) }}>Start over</button></span>
        </div>
        {(bad || own) && <p className="notice warn" role="status">{own ? OWN : 'That link was incomplete. Ask for it again.'}</p>}
        {got && !reveal && <p className="notice" role="status">{got}'s choices have arrived. Finish yours to see them.</p>}
        {reveal ? <Reveal /> : done[me] ? (
          <div className="stack"><h2>You're done. Now for {names[other]}.</h2><p>Send your choices across, or hand over this device.</p><button className="btn" onClick={() => actions.setMe(other)}>Hand this device to {names[other]}</button>
            <button className="link" onClick={() => actions.setDone(me, false)}>I want to change something</button></div>
        ) : (
          <><Deck who={me} onEmpty={<div className="empty stack"><h2>That's all of them</h2><button className="btn solid" onClick={() => actions.setDone(me, true)}>Seal my answers</button></div>} />
            {mine > 0 && mine < total && <div className="stack" style={{ marginTop: '2rem' }}><p>Had enough? You can stop early, and anything you skipped is left out.</p><button className="btn" onClick={() => actions.setDone(me, true)}>I've finished choosing</button></div>}
            <details style={{ marginTop: '2.5rem' }}><summary>Change an earlier answer</summary><RatedList who={me} /></details></>
        )}
        <div className="modes section">{(done[me] || reveal) && <Send who={me} />}<Receive me={me} onGot={(s) => setGot(s.name)} /></div>
        <Sharing />
        {reveal && <p className="small muted">If either of you changes an answer here, send a fresh link. Sealed answers never update by themselves.</p>}
      </div>
    </>
  )
}
