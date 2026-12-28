import { useState } from 'react'
import { rankCrossings, transport, type Direction, type Plan } from '../lib/calc'
import { gbp, hm, miles } from '../lib/format'
import { actions, useStore } from '../lib/store'
import type { Property } from '../lib/types'
import { Seg } from './ui'

const colour: Record<string, string> = { drive: 'var(--forest)', wait: 'var(--wait)', disembark: 'var(--wait)', crossing: 'var(--water)', stop: 'var(--stop)' }

export function Timeline({ d, mini = false }: { d: Direction; mini?: boolean }) {
  const label = d.segments.map((s) => `${s.label} ${hm(s.min)}`).join(', ')
  return (
    <div className={`tl ${mini ? 'mini' : ''}`} role="img" aria-label={`Journey of ${hm(d.elapsedMin)}: ${label}`}>
      {d.segments.map((s, i) => (
        <div key={i} className={s.kind} style={{ flexGrow: s.min, flexBasis: 0 }} title={`${s.label}: ${hm(s.min)}`} />
      ))}
    </div>
  )
}

export default function Journey({ p, plan: pl }: { p: Property; plan: Plan }) {
  const [dir, setDir] = useState<'out' | 'back'>('out')
  const settings = useStore((s) => s.settings)
  const d = pl[dir]
  const ranked = pl.crossing ? rankCrossings(p, settings) : null
  const cur = ranked?.rows.find((r) => r.crossing.id === pl.crossing!.id)
  const bestOf = (mode: 'ferry' | 'train') => ranked?.rows.filter((r) => r.crossing.mode === mode).sort((a, b) => a.blended - b.blended)[0]
  const kinds = [...new Set(d.segments.map((s) => (s.kind === 'disembark' ? 'wait' : s.kind)))]
  const names: Record<string, string> = { drive: 'Driving', wait: 'Check-in, waiting, unloading', crossing: 'Crossing', stop: 'Rest and fuel' }
  const ferry = bestOf('ferry')
  const train = bestOf('train')

  return (
    <div className="stack" style={{ '--s': '1.6rem' } as React.CSSProperties}>
      <div className="row between">
        <Seg label="Direction" value={dir} onChange={setDir} options={[{ value: 'out', label: 'Going, 31 Dec' }, { value: 'back', label: 'Coming home, 2 Jan' }]} />
        {ferry && train && (
          <Seg
            label="Crossing type"
            value={pl.crossing!.mode}
            onChange={(m) => actions.setRoute(p.id, (m === 'ferry' ? ferry : train).crossing.id)}
            options={[{ value: 'ferry', label: 'Ferry' }, { value: 'train', label: 'LeShuttle' }]}
          />
        )}
      </div>

      <div className="figs num">
        <div><b>{hm(d.elapsedMin)}</b><span>door to door, everything included</span></div>
        <div><b>{hm(d.driveMin)}</b><span>of it driving</span></div>
        <div><b>{miles(d.roadKm)} mi</b><span>on the road ({Math.round(d.roadKm)} km)</span></div>
        <div><b>{d.departClock}</b><span>leave, {d.departZone}</span></div>
        <div><b>{d.arriveClock}</b><span>arrive, {d.arriveZone}</span></div>
      </div>

      <div>
        <Timeline d={d} />
        <div className="tl-key">
          {kinds.map((k) => (
            <span key={k}><i style={{ background: colour[k] }} />{names[k]}</span>
          ))}
        </div>
      </div>
      {d.note && <p className="notice">{d.note}</p>}

      <ol className="legs num">
        {d.segments.map((s, i) => (
          <li key={i}>
            <span className="t">{hm(s.min)}</span>
            <span>
              <b>{s.label}</b>
              {s.from && s.to ? `, ${s.from} to ${s.to}` : ''}
              <br />
              <span className="muted small">{s.detail}</span>
            </span>
            <span className="muted small">{s.km ? `${miles(s.km)} mi / ${Math.round(s.km)} km` : ''}{s.estimate ? (s.km ? ', estimate' : 'estimate') : ''}</span>
          </li>
        ))}
      </ol>

      {ranked && cur && (
        <div className="stack">
          <h3>Every crossing we checked</h3>
          <div className="table-x">
            <table className="list num">
              <thead>
                <tr><th>Sailing</th><th>Out</th><th>Back</th><th>Return fare</th><th>Door to door</th><th>Whole trip</th><th><span className="sr">Choose</span></th></tr>
              </thead>
              <tbody>
                {[...ranked.rows].sort((a, b) => a.blended - b.blended).map((r) => {
                  const c = r.crossing
                  const tags = [c.id === ranked.best.id && 'best overall', c.id === ranked.cheapest.id && 'cheapest', c.id === ranked.fastest.id && 'fastest'].filter(Boolean).join(', ')
                  return (
                    <tr key={c.id}>
                      <td style={{ width: 'auto' }}><b style={{ fontWeight: 550 }}>{c.label}</b>{tags && <><br /><span className="small muted">{tags}</span></>}</td>
                      <td>{c.out.depart}</td>
                      <td>{c.back.depart}</td>
                      <td>{gbp(settings.crossingPrice[c.id] ?? c.price, c.price % 1 ? 2 : 0)}</td>
                      <td>{hm(r.plan.out.elapsedMin)}</td>
                      <td>{gbp(r.plan.total)}</td>
                      <td>{c.id === pl.crossing!.id ? <span className="mark"><i className="dot" />Selected</span> : <button className="link" onClick={() => actions.setRoute(p.id, c.id)}>Use this</button>}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <details>
            <summary>Ticket terms for {pl.crossing!.label}</summary>
            <div className="prose small" style={{ marginTop: '.8rem' }}>
              <p>{pl.crossing!.ticketType}. {pl.crossing!.flexibility}</p>
              <p>{pl.crossing!.cancellation}</p>
              <p>{pl.crossing!.checkInNote}</p>
              <p><a href={pl.crossing!.bookingUrl} target="_blank" rel="noreferrer">Book or recheck with {pl.crossing!.operator}</a>. Fares were read on 28 December and will move.</p>
            </div>
          </details>
        </div>
      )}

      <details>
        <summary>Tolls, fuel and the free way round</summary>
        <div className="prose small" style={{ marginTop: '.8rem' }}>
          <p>
            About {pl.litres.toFixed(0)} litres for {pl.roadMilesReturn} miles there and back: {gbp(pl.fuel.out)} going and {gbp(pl.fuel.back)} coming home at {settings.mpg} mpg.
          </p>
          {pl.tolls.length ? (
            <ul>{pl.tolls.map((t, i) => <li key={i}>{t.label}: {gbp(t.gbp, 2)}{t.verified ? '' : ' (not verified)'}. {t.note}</li>)}</ul>
          ) : (
            <p>No tolls or road charges on this route.</p>
          )}
          {pl.tollFreeSaving && <p>Avoiding them would save about {gbp(pl.tollFreeSaving.gbp)} and add roughly {hm(pl.tollFreeSaving.extraMin)} across both journeys{pl.tollFreeSaving.extraKm ? ` and ${Math.round(pl.tollFreeSaving.extraKm)} km` : ''}.</p>}
          {p.journey.kind === 'eu' && p.journey.tolls.filter((t) => t.alt).map((t) => <p key={t.name}>{t.name}: is the free route worth it? {t.alt!.worthIt}</p>)}
          <p className="muted">Drive times: OpenStreetMap routing plus your {settings.trafficPct}% traffic allowance. Fuel prices as of {transport.fuel.GB.asOf} (UK).</p>
        </div>
      </details>
    </div>
  )
}

export function Costs({ plan: pl }: { plan: Plan }) {
  return (
    <table className="costs">
      <tbody>
        {pl.costs.filter((c) => c.gbp > 0 || ['parking', 'tolls', 'permits'].includes(c.key)).map((c) => (
          <tr key={c.key}>
            <td>
              {c.label} <span className="small muted">{c.gbp > 0 ? (c.verified ? '(verified)' : '(estimate)') : ''}</span>
              {(c.original || c.note) && <div className="small muted">{[c.original, c.note].filter(Boolean).join('. ')}</div>}
            </td>
            <td>{gbp(c.gbp, 2)}</td>
          </tr>
        ))}
        <tr className="total"><td>Whole trip</td><td>{gbp(pl.total)}</td></tr>
      </tbody>
    </table>
  )
}
