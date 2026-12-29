import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Heart, X } from 'lucide-react'
import { isCentral, stayAndParking, type Row } from '../lib/data'
import { featureLabels, gbp, hm, miles, plural, review, statusLabel, flag } from '../lib/format'
import { actions, useStore } from '../lib/store'
import type { Plan } from '../lib/calc'
import type { Property, Rating } from '../lib/types'

/** Ask the listing's own image server for a sensible size instead of the full original. */
export function sized(url: string, w: number) {
  if (url.includes('muscache.com')) return url.replace(/([?&]im_w=)\d+/, `$1${w <= 480 ? 480 : w <= 720 ? 720 : 1200}`)
  if (url.includes('bstatic.com')) return url.replace(/\/max\d+(x\d+)?\//, w <= 500 ? '/max500/' : '/max1024x768/')
  return url
}

export function Photo({ p, i = 0, w = 720, eager = false, alt }: { p: Property; i?: number; w?: number; eager?: boolean; alt?: string }) {
  const [state, setState] = useState<'loading' | 'in' | 'failed'>('loading')
  const im = p.images[i]
  const failed = state === 'failed' || !im
  return (
    <div className="photo">
      {failed ? (
        <div className="missing">Photo not loading here. The listing has it.</div>
      ) : (
        <img
          key={im.url}
          src={sized(im.url, w)}
          alt={alt ?? (i ? `${p.name}, photo ${i + 1}` : `${p.name}, ${p.locality}`)}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={eager ? 'high' : 'auto'}
          referrerPolicy="no-referrer"
          className={state === 'in' ? 'in' : ''}
          style={im.trim ? { scale: '1.05' } : undefined}
          onLoad={() => setState('in')}
          onError={() => setState('failed')}
        />
      )}
    </div>
  )
}

export function HeartButton({ p, className = 'heart' }: { p: Property; className?: string }) {
  const on = useStore((s) => s.favourites.includes(p.id))
  return (
    <button className={className} aria-pressed={on} aria-label={on ? `Remove ${p.name} from favourites` : `Save ${p.name} to favourites`} onClick={() => actions.toggleFavourite(p.id)}>
      <Heart size={19} strokeWidth={1.7} />
    </button>
  )
}

/** The one place a verdict is given. Tapping the current answer clears it. */
export function Verdict({ p }: { p: Property }) {
  const said = useStore((s) => s.ratings.us[p.id])
  return (
    <div className="verdict" role="group" aria-label={`Your verdict on ${p.name}`}>
      {(['love', 'maybe', 'pass'] as Rating[]).map((r) => (
        <button key={r} className={r} aria-pressed={said === r} onClick={() => (said === r ? actions.unrate('us', p.id) : actions.rate('us', p.id, r))}>
          {r === 'love' && <Heart size={15} strokeWidth={1.8} />}{{ love: 'Love', maybe: 'Maybe', pass: 'No' }[r]}
        </button>
      ))}
    </div>
  )
}

export function CompareToggle({ p }: { p: Property }) {
  const list = useStore((s) => s.compare)
  const on = list.includes(p.id)
  return (
    <button className="link small" disabled={!on && list.length >= 4} aria-pressed={on} onClick={() => actions.toggleCompare(p.id)}>
      {on ? 'Remove from compare' : 'Compare'}
    </button>
  )
}

export const crossingWord = (pl: Plan) => (pl.crossing ? (pl.crossing.mode === 'ferry' ? 'Includes ferry' : 'Includes LeShuttle') : 'No crossing')

export function Status({ p }: { p: Property }) {
  const s = p.availability.status
  return (
    <span className="mark">
      <i className={`dot ${s === 'verified' ? '' : 'warn'}`} />
      {statusLabel[s] || s}
      {s === 'verified' && p.availability.unitsLeft ? `, ${p.availability.unitsLeft} left` : ''}
    </span>
  )
}

export function Card({ row, shape = '', eager = false }: { row: Row; shape?: '' | 'tall' | 'wide'; eager?: boolean }) {
  const { p, plan: pl } = row
  const said = useStore((s) => s.ratings.us[p.id])
  const seen = useStore((s) => s.seen.includes(p.id))
  return (
    <article className={`card ${shape} ${said === 'pass' ? 'ruled' : ''}`}>
      {(said === 'maybe' || said === 'pass' || (seen && !said)) && <span className="said">{said === 'maybe' ? 'Maybe' : said === 'pass' ? 'Ruled out' : 'Looked at'}</span>}
      <HeartButton p={p} />
      <Link className="cover" to={`/stay/${p.id}`}>
        <Photo p={p} w={shape === 'wide' ? 1200 : 720} eager={eager} />
        <div className="card-body">
          <h3>{p.name}</h3>
          <p className="muted small">
            {p.locality}, {p.country === 'GB' ? p.region : flag[p.country]}
          </p>
          <div className="card-figs num">
            <div>
              <b>{p.price.amount == null ? 'Ask' : gbp(pl.total)}</b>
              <span>whole trip</span>
            </div>
            <div>
              <b>{hm(pl.out.elapsedMin)}</b>
              <span>door to door</span>
            </div>
          </div>
          <p className="small muted">
            {p.price.amount == null ? 'Price on request' : `${gbp(pl.accommodation)} stay`}, {miles(pl.out.roadKm)} road miles.{' '}
            {pl.crossing ? crossingWord(pl) + '. ' : ''}
            {review(p) ? `Guests: ${review(p)}.` : 'No guest score.'}
          </p>
          {isCentral(p) && <p className="small num"><b>{gbp(stayAndParking(p))}</b> for the room and parking</p>}
          <p className="small">{featureLabels(p).join(', ')}</p>
        </div>
      </Link>
      <div className="row between" style={{ marginTop: '.5rem' }}>
        <Status p={p} />
        <CompareToggle p={p} />
      </div>
    </article>
  )
}

export function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Sheet({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className="sheet" aria-label={title} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      {open && (
        <div className="sheet-in">
          <header>
            <h3>{title}</h3>
            <button className="icon-btn" onClick={onClose} aria-label="Close">
              <X size={20} />
            </button>
          </header>
          <div className="body">{children}</div>
          {footer && <footer>{footer}</footer>}
        </div>
      )}
    </dialog>
  )
}

export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  useEffect(() => {
    document.title = `${title} | Somewhere for Two`
  }, [title])
  return (
    <header className="wrap page-head">
      <h1>{title}</h1>
      {children && <div className="lede">{children}</div>}
    </header>
  )
}

export function download(name: string, text: string, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export const places = (n: number) => plural(n, 'place')
