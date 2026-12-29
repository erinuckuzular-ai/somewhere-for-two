import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useRows, type Row } from '../lib/data'
import { gbp, hm, plural } from '../lib/format'
import { useStore } from '../lib/store'
import { useSync } from '../lib/sync'
import { handful, pick, useVerdict } from '../lib/wheel'
import { PageHead, Photo, Seg } from '../components/ui'

type Pool = 'belgium' | 'anywhere' | 'love'
const SLICES = 12
const TURN_MS = 6000

const at = (deg: number, r: number) => [r * Math.sin((deg * Math.PI) / 180), -r * Math.cos((deg * Math.PI) / 180)].map((n) => n.toFixed(2)).join(' ')
const short = (name: string) => {
  const s = name.replace(/ by the Bourgoyen/, '').replace(/ \(.*\)$/, '')
  return s.length > 21 ? s.slice(0, 20).trimEnd() + '…' : s
}

function Wheel({ rows, turn, ms }: { rows: Row[]; turn: number; ms: number }) {
  const step = 360 / rows.length
  return (
    <div className="wheel" aria-hidden="true">
      <svg viewBox="-104 -104 208 208">
        <g className="wheel-disc" style={{ transform: `rotate(${turn}deg)`, transitionDuration: `${ms}ms` }}>
          {rows.map((r, i) => {
            const mid = (i + 0.5) * step
            return (
              <g key={r.p.id} className={`slice s${rows.length % 3 === 1 && i === rows.length - 1 ? 1 : i % 3}`}>
                <path d={`M0 0L${at(i * step, 100)}A100 100 0 ${step > 180 ? 1 : 0} 1 ${at((i + 1) * step, 100)}Z`} />
                <text transform={`rotate(${mid - 90})`} x="94" textAnchor="end" dominantBaseline="central">{short(r.p.name)}</text>
              </g>
            )
          })}
          <circle r="100" className="wheel-rim" />
        </g>
        <circle r="9" className="wheel-hub" />
        <path d="M-6 -104H6L0 -90Z" className="wheel-pin" />
      </svg>
    </div>
  )
}

function Result({ row, fresh, onGone }: { row: Row; fresh: boolean; onGone: () => void }) {
  const { p, plan } = row
  const head = useRef<HTMLHeadingElement>(null)
  const [sure, setSure] = useState(false)
  useEffect(() => { if (fresh) head.current?.focus() }, [fresh])
  return (
    <div className="spin-result">
      <Link to={`/stay/${p.id}`} aria-label={`${p.name}, full details`}><Photo p={p} w={1200} eager /></Link>
      <div className="stack">
        <h2 ref={head} tabIndex={-1}>{p.name}</h2>
        <p className="muted">{p.locality}</p>
        <p>{p.distinctive}</p>
        <p className="num">{gbp(plan.total)} for the whole trip, {hm(plan.out.elapsedMin)} door to door.</p>
        <div className="row">
          <a className="btn solid" href={p.booking.url} target="_blank" rel="noreferrer">Check it's still free</a>
          <Link className="btn" to={`/stay/${p.id}`}>See the plan</Link>
        </div>
        {sure ? (
          <div className="notice stack"><p>Only if it's really gone. Changing your mind doesn't count.</p><div className="row"><button className="btn" onClick={onGone}>It's sold out</button><button className="link" onClick={() => setSure(false)}>We're going</button></div></div>
        ) : <p className="small muted">The wheel has spoken. The only way out is if <button className="link small" onClick={() => setSure(true)}>it's sold out</button></p>}
      </div>
    </div>
  )
}

export default function Spin() {
  const { map } = useRows()
  const said = useStore((s) => s.ratings.us)
  const max = useStore((s) => s.settings.softMax)
  const shared = useSync().code
  const verdict = useVerdict()
  const [pool, setPool] = useState<Pool>('belgium')
  const [cap, setCap] = useState(true)
  const [turn, setTurn] = useState(0)
  const [ms, setMs] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [fresh, setFresh] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const ids = [...map.values()].filter(({ p, plan, rank }) =>
    rank > 0 && p.price.amount != null && said[p.id] !== 'pass' && !verdict.gone.includes(p.id) &&
    (!cap || plan.total <= max) && (pool === 'anywhere' || (pool === 'belgium' ? p.country === 'BE' : said[p.id] === 'love'))).map((r) => r.p.id)
  const key = ids.join()
  // Twelve drawn at random from everything that qualifies, so every place has the same chance.
  const drawn = useMemo(() => handful(key ? key.split(',') : [], SLICES), [key])
  const [held, setHeld] = useState<string[] | null>(null)
  const slices = (held ?? drawn).map((id) => map.get(id)!).filter(Boolean)
  const won = verdict.id ? map.get(verdict.id) : undefined

  const spin = () => {
    if (spinning || won || slices.length < 2) return
    const n = pick(slices.length)
    const step = 360 / slices.length
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const stop = 360 - (n + 0.5) * step + (pick(1000) / 1000 - 0.5) * step * 0.7
    const time = calm ? 0 : TURN_MS
    setHeld(slices.map((r) => r.p.id))
    setMs(time)
    setTurn(Math.ceil(turn / 360) * 360 + 360 * 6 + stop)
    setSpinning(true)
    verdict.decide(slices[n].p.id)
    timer.current = setTimeout(() => { setSpinning(false); setFresh(true) }, time + 500)
  }
  const gone = () => { verdict.soldOut(); setHeld(null); setFresh(false); setMs(0); setTurn(0) }

  if (won && !spinning) {
    return <>
      <PageHead title="You're going here">{shared ? 'It shows on both phones. No arguing.' : 'The wheel picked. No arguing.'}</PageHead>
      <div className="wrap"><Result key={won.p.id} row={won} fresh={fresh} onGone={gone} /></div>
    </>
  }
  return (
    <>
      <PageHead title="Spin the wheel">One spin. Wherever it stops, you go.</PageHead>
      <div className="wrap spin">
        {slices.length > 1 ? <Wheel rows={slices} turn={turn} ms={ms} /> : (
          <div className="empty stack"><h2>Not enough to spin</h2><p>{pool === 'love' ? 'Love at least two places first, or spin a bigger group.' : 'Fewer than two places fit. Try a bigger group.'}</p></div>
        )}
        <div className="stack spin-side">
          <fieldset disabled={spinning} className="stack">
            <legend className="sr">What goes on the wheel</legend>
            <Seg label="Where" value={pool} onChange={setPool} options={[{ value: 'belgium', label: 'Belgium' }, { value: 'anywhere', label: 'Anywhere' }, { value: 'love', label: 'Ones we love' }]} />
            <label className="check"><input type="checkbox" checked={cap} onChange={(e) => setCap(e.target.checked)} />Only up to {gbp(max)} all in</label>
          </fieldset>
          <button className="btn solid spin-go" disabled={spinning || slices.length < 2} onClick={spin}>{spinning ? 'Spinning…' : 'Spin'}</button>
          <p className="small muted num">{ids.length > SLICES ? `${SLICES} on the wheel, drawn at random from ${ids.length}. ` : `${plural(ids.length, 'place')} on the wheel. `}Anything you marked No is left out.</p>
        </div>
      </div>
      <p className="sr" role="status">{spinning ? 'The wheel is spinning' : ''}</p>
    </>
  )
}
