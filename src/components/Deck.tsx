import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { RotateCcw } from 'lucide-react'
import { useRows, type Row } from '../lib/data'
import { featureLabels, gbp, hm, review } from '../lib/format'
import { actions, useStore, type Who } from '../lib/store'
import type { Rating } from '../lib/types'
import { Timeline } from './Journey'
import { crossingWord, Photo } from './ui'

export const ratingWord: Record<Rating, string> = { love: 'Love it', maybe: 'Maybe', pass: 'Not for us' }

export default function Deck({ who, onEmpty }: { who: Who; onEmpty: React.ReactNode }) {
  const { rows } = useRows()
  const ratings = useStore((s) => s.ratings[who])
  const history = useStore((s) => s.history[who])
  const order = useMemo(() => rows.filter((r) => r.rank > 0).sort((a, b) => a.rank - b.rank), [rows])
  const left = order.filter((r) => !ratings[r.p.id])
  const row: Row | undefined = left[0]
  const next = left[1]
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null)
  const start = useRef<{ x: number; y: number } | null>(null)
  const [shot, setShot] = useState(0)
  const done = order.length - left.length

  const rate = (r: Rating) => {
    if (!row) return
    actions.rate(who, row.p.id, r)
    setShot(0)
    setDrag(null)
  }
  const fn = useRef(rate)
  fn.current = rate

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (k === 'arrowright' || k === 'l') fn.current('love')
      else if (k === 'arrowleft' || k === 'n') fn.current('pass')
      else if (k === 'arrowup' || k === 'm') { e.preventDefault(); fn.current('maybe') }
      else if (k === 'u' || k === 'z') actions.undo(who)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [who])

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a,button')) return
    start.current = { x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent) => start.current && setDrag({ x: e.clientX - start.current.x, y: e.clientY - start.current.y })
  const up = () => {
    const d = drag
    start.current = null
    setDrag(null)
    if (!d) return
    if (d.x > 110) rate('love')
    else if (d.x < -110) rate('pass')
  }
  const hint = drag && Math.abs(drag.x) > 40 ? (drag.x > 0 ? 'Love it' : 'Not for us') : null

  return (
    <div className="deck">
      <div className="row between small muted num">
        <span>{done} of {order.length} decided</span>
        <button className="link" disabled={!history.length} onClick={() => actions.undo(who)}><RotateCcw size={15} />Undo last</button>
      </div>
      <progress max={order.length} value={done} aria-label="Progress" />
      {row ? (
        <>
          <div
            className="deck-card"
            key={row.p.id}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={() => { start.current = null; setDrag(null) }}
            style={drag ? { transform: `translateX(${drag.x}px) rotate(${drag.x / 45}deg)`, transition: 'none' } : undefined}
          >
            <div className="deck-photo">
              <Photo key={`${row.p.id}-${shot}`} p={row.p} i={shot} w={1200} eager />
              {hint && <strong className="deck-hint">{hint}</strong>}
              {row.p.images.length > 1 && <button className="btn solid deck-more" onClick={() => setShot((shot + 1) % row.p.images.length)}>Photo {shot + 1} of {row.p.images.length}</button>}
            </div>
            <div className="deck-text">
              <h2>{row.p.name}</h2>
              <p className="muted">{row.p.locality}, {row.p.region}</p>
              <p className="lede">{row.p.distinctive}</p>
              <div className="figs num">
                <div><b>{gbp(row.plan.total)}</b><span>whole trip</span></div>
                <div><b>{hm(row.plan.out.elapsedMin)}</b><span>door to door</span></div>
              </div>
              <Timeline d={row.plan.out} mini />
              <p className="small">{[...featureLabels(row.p, 5), crossingWord(row.plan), review(row.p) && `Guests ${review(row.p)}`].filter(Boolean).join(', ')}</p>
              <p className="small muted">Worth knowing: {row.p.drawbacks[0]}.</p>
              <Link className="link" to={`/stay/${row.p.id}`}>Read everything about it</Link>
            </div>
          </div>
          <div className="deck-actions">
            <button className="btn quiet" onClick={() => rate('pass')}>Not for us</button>
            <button className="btn quiet" onClick={() => rate('maybe')}>Maybe</button>
            <button className="btn solid" onClick={() => rate('love')}>Love it</button>
          </div>
          <p className="small muted deck-keys">Swipe, or use the keyboard: left for no, up for maybe, right for love, U to undo.</p>
          {next && <link rel="prefetch" as="image" href={next.p.images[0]?.url} referrerPolicy="no-referrer" />}
        </>
      ) : onEmpty}
    </div>
  )
}
