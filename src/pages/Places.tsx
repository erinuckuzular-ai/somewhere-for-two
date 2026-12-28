import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { LayoutGrid, List, Map as MapIcon, SlidersHorizontal, X } from 'lucide-react'
import { activeChips, categoryName, collections, countryName, passes, sortRows, useRows, type Filters, type SortKey } from '../lib/data'
import { resetFilters, setFilters, setSort, useFilters } from '../lib/filters'
import { featureLabels, gbp, hm, miles, review } from '../lib/format'
import { actions, useStore } from '../lib/store'
import { Card, HeartButton, PageHead, Photo, places, Seg, Sheet } from '../components/ui'

const CollectionMap = lazy(() => import('../components/MapView').then((m) => ({ default: m.CollectionMap })))

function Range({ label, value, min, max, step, show, onChange }: { label: string; value: number | null; min: number; max: number; step: number; show: (n: number) => string; onChange: (v: number | null) => void }) {
  return (
    <label className="field">
      <span className="row between"><span>{label}</span><span className="muted num">{value == null ? 'Any' : show(value)}</span></span>
      <input type="range" min={min} max={max} step={step} value={value ?? max} onChange={(e) => onChange(+e.target.value >= max ? null : +e.target.value)} />
    </label>
  )
}

export default function Places() {
  const { rows } = useRows()
  const { f, sort } = useFilters()
  const view = useStore((s) => s.view)
  const [open, setOpen] = useState(false)
  const [sp, setSp] = useSearchParams()
  const c = sp.get('c')
  useEffect(() => { if (c) resetFilters({ collection: c }) }, [c])

  const list = useMemo(() => sortRows(rows.filter((r) => passes(r, f)), sort), [rows, f, sort])
  const chips = activeChips(f)
  const coll = collections.find((x) => x.slug === f.collection)
  const clear = () => { setSp({}); resetFilters() }
  const drop = (patch: Partial<Filters>) => { if ('collection' in patch) setSp({}); setFilters(patch) }
  const regions = useMemo(() => [...new Set(rows.filter((r) => r.rank > 0).map((r) => r.p.region))].sort(), [rows])
  const cats = useMemo(() => [...new Set(rows.filter((r) => r.rank > 0).map((r) => r.p.category))], [rows])
  const flip = (k: 'countries' | 'categories', v: string) => setFilters({ [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] })
  const box = (k: keyof Filters, label: string) => (
    <label className="check" key={k}><input type="checkbox" checked={!!f[k]} onChange={(e) => setFilters({ [k]: e.target.checked })} />{label}</label>
  )

  return (
    <>
      <PageHead title={coll ? coll.title : 'All the places'}>{coll ? coll.line : 'Every price is the whole trip: the stay, fuel, crossing, tolls and parking.'}</PageHead>
      <div className="wrap toolbar">
        <div className="row">
          <button className="btn quiet" onClick={() => setOpen(true)}><SlidersHorizontal size={17} />Filters{chips.length ? ` (${chips.length})` : ''}</button>
          <label className="row small" style={{ gap: '.6rem' }}>Sort by
            <select className="input" style={{ width: 'auto' }} value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
              <option value="score">Our score</option><option value="total">Total trip cost</option><option value="journey">Journey time</option><option value="review">Guest reviews</option><option value="accommodation">Price of the stay</option><option value="distance">Road distance</option>
            </select>
          </label>
        </div>
        <Seg label="View" value={view} onChange={actions.setView} options={[{ value: 'grid', label: <><LayoutGrid size={16} />Photos</> }, { value: 'list', label: <><List size={16} />List</> }, { value: 'map', label: <><MapIcon size={16} />Map</> }]} />
      </div>
      <div className="wrap row results" aria-live="polite">
        <strong className="num">{places(list.length)}</strong>
        {chips.map((x) => <button key={x.label} className="chip" onClick={() => drop(x.clear)}>{x.label}<X size={14} aria-label="Remove" /></button>)}
        {chips.length > 0 && <button className="link small" onClick={clear}>Clear all</button>}
      </div>

      <div className="wrap">
        {!list.length ? (
          <div className="empty stack">
            <h2>Nothing fits all of that</h2>
            <p>{f.hotTub ? 'Private hot tubs were nearly all sold out for New Year. Try loosening something else, or look at shared ones.' : 'Try removing one filter, or stretching the budget or journey time a little.'}</p>
            <div className="row">{chips.slice(0, 3).map((x) => <button key={x.label} className="btn quiet" onClick={() => drop(x.clear)}>Remove “{x.label}”</button>)}<button className="btn solid" onClick={clear}>Show everything</button></div>
          </div>
        ) : view === 'map' ? (
          <Suspense fallback={<div className="map" aria-busy="true" />}><CollectionMap rows={list} /></Suspense>
        ) : view === 'list' ? (
          <div className="table-x">
            <table className="list num">
              <thead><tr><th><span className="sr">Photo</span></th><th>Place</th><th>Whole trip</th><th>Stay</th><th>Door to door</th><th>Driving</th><th>Road miles</th><th>Guests</th><th>Has</th><th><span className="sr">Save</span></th></tr></thead>
              <tbody>{list.map((r) => (
                <tr key={r.p.id}>
                  <td><div className="thumb photo"><Photo p={r.p} w={480} /></div></td>
                  <td style={{ minWidth: '13rem' }}><Link to={`/stay/${r.p.id}`}>{r.p.name}</Link><br /><span className="small muted">{r.p.locality}</span></td>
                  <td><b>{r.p.price.amount == null ? 'Ask' : gbp(r.plan.total)}</b></td><td>{r.p.price.amount == null ? '' : gbp(r.plan.accommodation)}</td>
                  <td>{hm(r.plan.out.elapsedMin)}</td><td>{hm(r.plan.out.driveMin)}</td><td>{miles(r.plan.out.roadKm)}{r.plan.crossing ? (r.plan.crossing.mode === 'ferry' ? ' + ferry' : ' + train') : ''}</td>
                  <td>{review(r.p) ?? 'None'}</td><td className="small">{featureLabels(r.p, 2).join(', ')}</td><td><HeartButton p={r.p} className="icon-btn" /></td>
                </tr>))}</tbody>
            </table>
          </div>
        ) : (
          <div className="grid">{list.map((r, i) => <Card key={r.p.id} row={r} shape={i % 7 === 0 && list.length > 3 ? 'wide' : ''} eager={i < 3} />)}</div>
        )}
      </div>

      <Sheet open={open} onClose={() => setOpen(false)} title="Filters" footer={<><button className="link" onClick={clear}>Reset all</button><button className="btn solid" onClick={() => setOpen(false)}>Show {places(list.length)}</button></>}>
        <label className="field"><span>Search</span><input type="search" value={f.q} placeholder="Name, place or feature" onChange={(e) => setFilters({ q: e.target.value })} /></label>
        <div className="stack">
          <Range label="Whole trip" value={f.maxTotal} min={250} max={650} step={10} show={(n) => `up to £${n}`} onChange={(v) => setFilters({ maxTotal: v })} />
          <Range label="Price of the stay" value={f.maxAccommodation} min={120} max={500} step={10} show={(n) => `up to £${n}`} onChange={(v) => setFilters({ maxAccommodation: v })} />
          <Range label="Getting there and back" value={f.maxTransport} min={20} max={300} step={10} show={(n) => `up to £${n}`} onChange={(v) => setFilters({ maxTransport: v })} />
          <Range label="Door to door" value={f.maxDoorHours} min={1} max={9} step={0.5} show={(n) => `within ${n} h`} onChange={(v) => setFilters({ maxDoorHours: v })} />
          <Range label="Time at the wheel" value={f.maxDriveHours} min={1} max={7} step={0.5} show={(n) => `within ${n} h`} onChange={(v) => setFilters({ maxDriveHours: v })} />
          <Range label="Road miles, one way" value={f.maxMiles} min={40} max={300} step={10} show={(n) => `within ${n}`} onChange={(v) => setFilters({ maxMiles: v })} />
          <Range label="Guest score, out of 10" value={f.minReview == null ? null : 10 - f.minReview} min={0} max={2} step={0.1} show={(n) => `${(10 - n).toFixed(1)} or more`} onChange={(v) => setFilters({ minReview: v == null ? null : +(10 - v).toFixed(1) })} />
        </div>
        <div className="stack"><h4>Where</h4>
          <Seg label="UK or Europe" value={f.where} onChange={(v) => setFilters({ where: v })} options={[{ value: 'all', label: 'Anywhere' }, { value: 'uk', label: 'UK' }, { value: 'europe', label: 'Europe' }]} />
          <div className="row" style={{ gap: '.5rem' }}>{(['GB', 'FR', 'BE', 'NL'] as const).map((x) => <button key={x} className="chip" aria-pressed={f.countries.includes(x)} onClick={() => flip('countries', x)}>{countryName[x]}</button>)}</div>
          <label className="field"><span>Region</span><select value={f.regions[0] ?? ''} onChange={(e) => setFilters({ regions: e.target.value ? [e.target.value] : [] })}><option value="">Any region</option>{regions.map((x) => <option key={x}>{x}</option>)}</select></label>
          <label className="field"><span>Crossing</span><select value={f.crossing} onChange={(e) => setFilters({ crossing: e.target.value as Filters['crossing'] })}><option value="any">Any</option><option value="none">No crossing</option><option value="ferry">By ferry</option><option value="leshuttle">By LeShuttle (switch crossing in Budget first)</option></select></label>
        </div>
        <div><h4>What it has</h4><div className="two">{box('hotTub', 'Private hot tub')}{box('sauna', 'Sauna')}{box('pool', 'Pool')}{box('fireplace', 'Fire or stove')}{box('bathtub', 'Bathtub')}{box('entire', 'Whole place')}{box('scenic', 'Scenic setting')}{box('restaurants', 'Restaurant within 15 min')}{box('activities', 'Plenty to do nearby')}{box('fireworks', 'Fireworks possible')}{box('tollFree', 'Toll-free route')}</div></div>
        <div className="stack"><h4>Kind of place</h4><div className="row" style={{ gap: '.5rem' }}>{cats.map((x) => <button key={x} className="chip" aria-pressed={f.categories.includes(x)} onClick={() => flip('categories', x)}>{categoryName[x]}</button>)}</div></div>
        <div><h4>Also show</h4>{box('includeStretch', 'Stretch budget, just over £550')}{box('includeBeyond', 'Beyond the eight-hour limit')}
          <label className="check"><input type="checkbox" checked={!f.verifiedOnly} onChange={(e) => setFilters({ verifiedOnly: !e.target.checked })} />Places we could not confirm</label></div>
      </Sheet>
    </>
  )
}
