import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowUpRight, ChevronLeft, ChevronRight, Heart } from 'lucide-react'
import { categoryName, countryName, meta, useRows } from '../lib/data'
import { checkedAt, gbp, hm, review, statusLabel } from '../lib/format'
import { actions, useStore } from '../lib/store'
import { transport } from '../lib/calc'
import type { Rating } from '../lib/types'
import Journey, { Costs } from '../components/Journey'
import Itinerary from '../components/Itinerary'
import { ratingWord } from '../components/Deck'
import { CompareToggle, crossingWord, Photo, Status } from '../components/ui'

const RouteMap = lazy(() => import('../components/MapView').then((m) => ({ default: m.RouteMap })))
const fwWord: Record<string, string> = { confirmed: 'Confirmed display', possible: 'Possible, not confirmed', restricted: 'Restricted here', unverified: 'Not verified', 'none-known': 'None found' }
const openWord: Record<string, string> = { 'confirmed-open': 'confirmed open on New Year’s Eve', closed: 'closed on New Year’s Eve', unconfirmed: 'New Year’s Eve opening not confirmed' }
const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return u } }

export default function Stay() {
  const { id = '' } = useParams()
  const { map } = useRows()
  const row = map.get(id)
  const [i, setI] = useState(0)
  const fav = useStore((s) => s.favourites.includes(id))
  const rating = useStore((s) => s.ratings.us[id])
  const note = useStore((s) => s.notes[id] ?? '')
  useEffect(() => { setI(0); document.title = `${row?.p.name ?? 'Not found'} | Somewhere for Two` }, [id, row?.p.name])
  if (!row) return <div className="wrap empty stack"><h1>We can't find that place</h1><p>It may have been removed when the research was updated.</p><Link className="btn solid" to="/places">See all the places</Link></div>
  const { p, plan: pl, score } = row
  const award = meta.awards.filter((a) => a.id === id)
  const n = p.images.length
  const fact = (k: string, v: string | number | null | undefined) => <div key={k}><dt>{k}</dt><dd>{v || <span className="muted">Not stated on the listing</span>}</dd></div>
  const sections = [['stay', 'The stay'], ['journey', 'The journey'], ['costs', 'The cost'], ['around', 'Around you'], ['plan', 'Two nights'], ['sources', 'Sources']]
  const jump = (s: string) => document.getElementById(s)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <article>
      <div className="wrap stay-head">
        <div>
          <h1>{p.name}</h1>
          <p className="lede">{p.distinctive}</p>
          <p className="muted">{p.locality}, {p.region}, {countryName[p.country]}. {p.type}, in {categoryName[p.category].toLowerCase()}.</p>
          {award.map((a) => <p key={a.key}><strong>{a.title}.</strong> {a.reason}</p>)}
        </div>
      </div>

      <div className="wrap gallery">
        <div className="g-main">
          <Photo key={`${id}-${i}`} p={p} i={i} w={1200} eager />
          {n > 1 && <div className="g-nav"><button className="icon-btn" aria-label="Previous photo" onClick={() => setI((i + n - 1) % n)}><ChevronLeft /></button><span className="num small">{i + 1} / {n}</span><button className="icon-btn" aria-label="Next photo" onClick={() => setI((i + 1) % n)}><ChevronRight /></button></div>}
        </div>
        {n > 1 && <div className="g-side">{p.images.map((_, k) => k).filter((k) => k !== i).slice(0, 3).map((k) => <button key={k} onClick={() => setI(k)} aria-label={`Show photo ${k + 1}`}><Photo p={p} i={k} w={480} /></button>)}</div>}
      </div>
      {p.images[i] && <p className="wrap small muted" style={{ marginTop: '.6rem' }}>Photo: <a href={p.images[i].sourceUrl} target="_blank" rel="noreferrer">{p.images[i].credit}</a></p>}

      <div className="wrap stay-grid">
        <div className="stay-main">
          <nav className="scroll-x stay-nav" aria-label="On this page">{sections.map(([k, l]) => <button key={k} className="link" onClick={() => jump(k)}>{l}</button>)}</nav>
          {p.tierReason && <p className="notice warn">{p.tierReason}</p>}

          <section id="stay" className="stack" style={{ '--s': '1.6rem' } as React.CSSProperties}>
            <p className="lede">{p.summary}</p>
            <div className="pros">
              <div><h3>Why go</h3><ul>{p.whyGo.map((x) => <li key={x}>{x}</li>)}</ul></div>
              <div><h3>What might bother you</h3><ul>{p.drawbacks.map((x) => <li key={x}>{x}</li>)}</ul></div>
            </div>
            <h3>What you would be booking</h3>
            <dl className="facts">
              {fact('Room or unit', p.unitName)}{fact('Privacy', p.privacy)}{fact('Bed', p.room.bed)}{fact('Bathroom', p.room.bathroom)}{fact('Shower', p.room.shower)}
              {fact('Bathtub', p.room.bathtub == null ? null : p.room.bathtub ? 'Yes' : 'No')}{fact('Heating', p.room.heating)}{fact('Kitchen', p.room.kitchen)}{fact('Size', p.room.sizeSqm && `${p.room.sizeSqm} m²`)}
              {fact('Parking', p.parking)}{fact('Check-in', p.checkIn)}{fact('Check-out', p.checkOut)}
            </dl>
            <h3>Warmth and water</h3>
            <dl className="facts">
              {fact('Hot tub', p.wellness.hotTub ?? 'None')}{fact('Sauna', p.wellness.sauna ?? 'None')}{fact('Fire', p.wellness.fireplace ?? 'None listed')}{fact('Pool', p.wellness.pool ?? 'None')}
              {p.wellness.spa && fact('Spa', p.wellness.spa)}
              {(p.features.hotTub || p.features.sauna || p.features.spa) && <>{fact('Included in the price', p.wellness.included == null ? 'Not confirmed' : p.wellness.included ? 'Yes' : 'No, charged extra')}{p.wellness.extraCharges && fact('Extra charges', p.wellness.extraCharges)}{fact('Running over New Year', p.wellness.openOverNewYear === 'unconfirmed' ? 'Not confirmed, ask before booking' : p.wellness.openOverNewYear)}</>}
            </dl>
            {p.wellness.notes && <p className="small muted prose">{p.wellness.notes}</p>}
          </section>

          <section id="journey" className="stack" style={{ '--s': '1.6rem' } as React.CSSProperties}><h2>The journey</h2><Journey p={p} plan={pl} /><Suspense fallback={<div className="map short" aria-busy="true" />}><RouteMap row={row} /></Suspense></section>

          <section id="costs" className="stack"><h2>The cost</h2>{p.price.amount == null ? <p className="notice">No confirmed price. The figures below cover transport only.</p> : null}<Costs plan={pl} />
            {pl.customised && <p className="notice">You have changed some of the assumptions, so parts of this use your figures. <button className="link" onClick={() => actions.resetSettings()}>Go back to ours</button></p>}
            <p className="small muted prose">Cancellation: {p.price.cancellation || 'see the listing'}. Food, drink and anything optional are not included. Euros converted at £1 = €{transport.fx.gbpToEur}, {transport.fx.asOf}.</p></section>

          <section id="around" className="stack" style={{ '--s': '1.6rem' } as React.CSSProperties}><h2>Around you</h2>
            <div className="pros">
              <div><h3>Places to go</h3>{p.nearby.length ? <ul className="near">{p.nearby.map((x) => <li key={x.name}><b>{x.name}</b> <span className="muted num">{x.driveMin != null ? `${x.driveMin} min drive${x.distanceKm ? `, ${Math.round(x.distanceKm)} km` : ''}` : 'drive time not checked'}</span>{(x.newYear || x.note) && <p className="small muted">{x.newYear || x.note}</p>}</li>)}</ul> : <p className="muted">We did not research this area.</p>}</div>
              <div><h3>Where to eat</h3>{p.restaurants.length ? <ul className="near">{p.restaurants.map((x) => <li key={x.name}><b>{x.name}</b> <span className="muted num">{x.driveMin ? `${x.driveMin} min drive` : ''}</span><p className="small muted">{[x.note, openWord[x.nyeStatus || 'unconfirmed']].filter(Boolean).join('. ')}.{x.source?.startsWith('http') && <> <a href={x.source} target="_blank" rel="noreferrer">Source</a></>}</p></li>)}</ul> : <p className="muted">Nothing confirmed. Ask the host.</p>}</div>
            </div>
            <div className="notice stack">
              <h3>Midnight</h3><p>{p.nye.summary}</p>
              <p><strong>Fireworks: {fwWord[p.nye.fireworks.status] ?? p.nye.fireworks.status}.</strong> {p.nye.fireworks.detail} {p.nye.fireworks.source && <a href={p.nye.fireworks.source} target="_blank" rel="noreferrer">Source</a>}</p>
              {p.nye.events.map((e) => <p key={e.name}><strong>{e.name}</strong> ({e.status}). {e.detail} {e.source && <a href={e.source} target="_blank" rel="noreferrer">Source</a>}</p>)}
            </div>
          </section>

          <section id="plan" className="stack"><h2>Two nights here</h2><Itinerary row={row} /></section>

          <section id="sources" className="stack"><h2>Sources</h2>
            <p>{statusLabel[p.availability.status]}, last checked {checkedAt(p.availability.checkedAt)}. {p.availability.evidence}</p>
            <ul className="prose small">{[...new Set(p.sources)].map((s) => <li key={s}>{s.startsWith('http') ? <a href={s} target="_blank" rel="noreferrer">{host(s)}</a> : s}</li>)}<li>Drive times and distances: OSRM routing on OpenStreetMap data</li><li>UK fuel: <a href={transport.fuel.GB.source} target="_blank" rel="noreferrer">{host(transport.fuel.GB.source)}</a></li>{pl.crossing && <li>Crossing fare: <a href={pl.crossing.source} target="_blank" rel="noreferrer">{pl.crossing.operator}</a>, {checkedAt(transport.checkedAt)}</li>}</ul>
          </section>
        </div>

        <aside className="stay-side">
          <div className="stack">
            <div className="figs num"><div><b>{p.price.amount == null ? 'Ask' : gbp(pl.total)}</b><span>whole trip</span></div><div><b>{hm(pl.out.elapsedMin)}</b><span>door to door</span></div></div>
            <p className="small">{p.price.amount == null ? '' : `${gbp(pl.accommodation)} for the stay, `}{gbp(pl.transportCost)} to get there and back. {crossingWord(pl)}.</p>
            <p className="small">{review(p) ? `${review(p)}${p.reviews.count ? ` from ${p.reviews.count} guests` : ''}${p.reviews.source ? `, ${p.reviews.source}` : ''}.` : 'No guest score found.'} Our own score: {score.total.toFixed(0)}/100.</p>
            <Status p={p} />
            <a className="btn solid" style={{ width: '100%' }} href={p.booking.url} target="_blank" rel="noreferrer">See it on {p.booking.platform}<ArrowUpRight size={17} /></a>
            <button className="btn" style={{ width: '100%' }} aria-pressed={fav} onClick={() => actions.toggleFavourite(id)}><Heart size={17} fill={fav ? 'currentColor' : 'none'} />{fav ? 'In your favourites' : 'Save to favourites'}</button>
            <div className="seg" role="group" aria-label="Your rating">{(['pass', 'maybe', 'love'] as Rating[]).map((r) => <button key={r} aria-pressed={rating === r} onClick={() => (rating === r ? actions.unrate('us', id) : actions.rate('us', id, r))}>{ratingWord[r]}</button>)}</div>
            <CompareToggle p={p} />
            <label className="field"><span>Your notes</span><textarea rows={3} value={note} onChange={(e) => actions.setNote(id, e.target.value)} placeholder="Ask about late check-in…" /></label>
          </div>
        </aside>
      </div>
    </article>
  )
}
