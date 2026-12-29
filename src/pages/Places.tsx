import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, useSearchParams } from 'react-router-dom'
import { Beer, CircleParking, LayoutGrid, List, Map as MapIcon, SlidersHorizontal, X } from 'lucide-react'
import { CENTRAL_MAX, emptyFilters, activeChips, categoryName, collections, countryName, isCentral, passes, sortRows, stayAndParking, useRows, type Filters, type Row, type SortKey } from '../lib/data'
import { resetFilters, setFilters, setSort, setTab as setMainTab, useFilters, type Tab } from '../lib/filters'
import { CITIES, city, TREATS_CHECKED, type City, type CityInfo } from '../lib/cities'
import { featureLabels, gbp, hm, miles, review } from '../lib/format'
import { actions, useStore } from '../lib/store'
import { useSync } from '../lib/sync'
import { Card, Photo, places, Seg, Sheet, Verdict } from '../components/ui'

const CollectionMap = lazy(() => import('../components/MapView').then((m) => ({ default: m.CollectionMap })))

function Range({ label, value, min, max, step, show, onChange }: { label: string; value: number | null; min: number; max: number; step: number; show: (n: number) => string; onChange: (v: number | null) => void }) {
  return (
    <label className="field">
      <span className="row between"><span>{label}</span><span className="muted num">{value == null ? 'Any' : show(value)}</span></span>
      <input type="range" min={min} max={max} step={step} value={value ?? max} onChange={(e) => onChange(+e.target.value >= max ? null : +e.target.value)} />
    </label>
  )
}

let spot = { key: '', top: 0 }

function Line({ r, hover }: { r: Row; hover: (id: string | null) => void }) {
  const { p, plan } = r
  const said = useStore((s) => s.ratings.us[p.id])
  const seen = useStore((s) => s.seen.includes(p.id))
  return (
    <li className={`line ${said === 'pass' ? 'ruled' : ''}`} onMouseEnter={() => hover(p.id)} onMouseLeave={() => hover(null)} onFocus={() => hover(p.id)} onBlur={() => hover(null)}>
      <Link className="line-pic" to={`/stay/${p.id}`} tabIndex={-1} aria-hidden="true"><Photo p={p} w={480} /></Link>
      <div>
        <h3><Link to={`/stay/${p.id}`}>{p.name}</Link></h3>
        <p className="small muted">{p.locality}{seen && !said ? '. Looked at' : ''}</p>
        <p className="num line-figs"><b>{p.price.amount == null ? 'Ask' : gbp(plan.total)}</b> all in <b>{hm(plan.out.elapsedMin)}</b> away</p>
        {isCentral(p) && <p className="small num">{gbp(stayAndParking(p))} for the room and parking</p>}
        <p className="small muted">{[featureLabels(p, 3).join(', '), review(p) && `Guests: ${review(p)}`].filter(Boolean).join('. ')}</p>
        <Verdict p={p} />
      </div>
    </li>
  )
}

const km = (p: Row['p'], [lat, lng]: [number, number]) => Math.hypot((p.lat - lat) * 111.2, (p.lng - lng) * 69.9)

function Treats({ of }: { of: NonNullable<CityInfo['treats']> }) {
  return <>
    <p>{of.tip}</p>
    {(['beer', 'waffles', 'chocolate'] as const).map((k) => (
      <section key={k}><h3>{k[0].toUpperCase() + k.slice(1)}</h3>
        <ul className="treats">{of[k].map((t) => (
          <li key={t.name}>
            <h4>{t.name}</h4>
            <p className="small">{t.note} <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${t.name} ${t.where}`)}`} target="_blank" rel="noreferrer">{t.where}</a></p>
            <dl className="small num">{['31 Dec', '1 Jan', '2 Jan'].map((d, i) => <div key={d}><dt className="muted">{d}</dt><dd className={t.hours[i] === 'Closed' ? 'muted' : ''}>{t.hours[i]}</dd></div>)}</dl>
          </li>))}
        </ul>
      </section>))}
    <p className="small muted">Hours as listed online on {TREATS_CHECKED}. Kitchens and bars often change plans at New Year, so check before you set off.</p>
  </>
}

/** The main list, or with `at` one of the separate city lists, which have their own tabs and no filters. */
export default function Places({ at }: { at?: City }) {
  const info = at && city[at]
  const all = useRows()
  const rows = at ? all.lists[at] : all.rows
  const main = useFilters()
  const { sort } = main
  const f = at ? emptyFilters : main.f
  const [cityTab, setCityTab] = useState<Tab>('all')
  const tab = at ? cityTab : main.tab
  const setTab = at ? setCityTab : setMainTab
  const said = useStore((s) => s.ratings.us)
  const shared = useSync().code
  const [hot, setHot] = useState<string | null>(null)
  const [inView, setInView] = useState<((r: Row) => boolean) | null>(null)
  const onBounds = useCallback((fn: ((r: Row) => boolean) | null) => setInView(() => fn), [])
  const view = useStore((s) => s.view)
  const [open, setOpen] = useState(false)
  const [treats, setTreats] = useState(false)
  const [sp, setSp] = useSearchParams()
  const c = sp.get('c')
  const central = at === 'brussels' && sp.has('central')
  useEffect(() => { if (c && !at) resetFilters({ collection: c }) }, [c, at])

  const match = useMemo(() => central
    ? rows.filter((r) => isCentral(r.p)).sort((a, b) => stayAndParking(a.p) - stayAndParking(b.p))
    : sortRows(rows.filter((r) => passes(r, f)), sort), [rows, f, sort, central])
  const list = useMemo(() => match.filter((r) => tab === 'all' || (tab === 'todo' ? !said[r.p.id] : said[r.p.id] === tab)), [match, tab, said])
  const counts = { all: match.length, todo: 0, love: 0, maybe: 0, pass: 0 }
  match.forEach((r) => { counts[said[r.p.id] ?? 'todo']++ })
  const sorter = central ? <span className="small muted">Cheapest room and parking first</span> : (
    <label className="row small" style={{ gap: '.6rem' }}>Sort by
      <select className="input" style={{ width: 'auto' }} value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
        <option value="score">Our score</option><option value="total">Total trip cost</option><option value="journey">Journey time</option><option value="review">Guest reviews</option><option value="accommodation">Price of the stay</option><option value="distance">Road distance</option>
      </select>
    </label>
  )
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

  const tabs: [Tab, string][] = [['all', 'All'], ['todo', 'To decide'], ['love', 'Love'], ['maybe', 'Maybe'], ['pass', 'No']]
  const fitKey = JSON.stringify([at, f, tab, central])
  const title = info ? info.title : coll ? coll.title : 'All the places'
  const near = info ? [...all.map.values()].filter((r) => r.rank > 0 && r.p.list !== at && km(r.p, info.at) <= info.reach).sort((a, b) => km(a.p, info.at) - km(b.p, info.at)) : []
  useEffect(() => { document.title = `${title} | Somewhere for Two` }, [title])
  const showAll = () => { if (!at) clear(); setTab('all') }

  const shown = inView && view === 'map' ? list.filter(inView) : list
  const empty = (
    <div className="empty stack">
      {match.length ? <>
        <h2>{tab === 'todo' ? "You've been through them all" : `Nothing under “${tabs.find(([k]) => k === tab)![1]}” yet`}</h2>
        <p>{tab === 'todo' ? 'Every place here has an answer. See which ones you loved.' : 'Mark places Love, Maybe or No as you go and they collect here.'}</p>
        <button className="btn solid" onClick={() => setTab(tab === 'todo' ? 'love' : 'all')}>{tab === 'todo' ? 'See the ones you loved' : 'Show all'}</button>
      </> : <>
        <h2>Nothing fits all of that</h2>
        <p>{f.hotTub ? 'Private hot tubs were nearly all sold out for New Year. Try loosening something else, or look at shared ones.' : 'Try removing one filter, or stretching the budget or journey time a little.'}</p>
        <div className="row">{chips.slice(0, 3).map((x) => <button key={x.label} className="btn quiet" onClick={() => drop(x.clear)}>Remove “{x.label}”</button>)}<button className="btn solid" onClick={showAll}>Show everything</button></div>
      </>}
    </div>
  )

  const also = info && near.length > 0 && (
    <div className="also-near">
      <h2 className="h4">Also near {info.name}, on your other lists</h2>
      <ul>{near.map((r) => <li key={r.p.id}><Link to={`/stay/${r.p.id}`}>{r.p.name}</Link> <span className="small muted num">{r.p.locality}, {gbp(r.plan.total)} all in{said[r.p.id] ? `. ${tabs.find(([k]) => k === said[r.p.id])![1]}` : ''}</span></li>)}</ul>
    </div>
  )

  // The list scrolls on its own beside the map, so remember where it was.
  const listEl = useRef<HTMLDivElement>(null)
  useEffect(() => { if (listEl.current && spot.key === fitKey) listEl.current.scrollTop = spot.top; else listEl.current?.scrollTo(0, 0) }, [fitKey, view])

  return (
    <>
      <div className={view === 'map' ? 'map-page' : ''}>
      <div className={`wrap bar ${view === 'map' ? 'wide' : ''}`}>
        <h1>{title}</h1>
        <nav className="lists num" aria-label="Which list"><NavLink to="/places">Main list</NavLink>{CITIES.map((x) => <NavLink key={x} to={`/${x}`}>{city[x].name} ({all.lists[x].filter((r) => r.rank > 0).length})</NavLink>)}</nav>
        <div className="scroll-x marks" role="group" aria-label="Show">
          {tabs.map(([k, l]) => <button key={k} className={`chip num ${k}`} aria-pressed={tab === k} onClick={() => setTab(k)}>{l} {counts[k]}</button>)}
        </div>
        <div className="row bar-end">
          {at === 'brussels' && <button className="btn quiet" aria-pressed={central} onClick={() => setSp(central ? {} : { central: '1' }, { replace: true })}><CircleParking size={17} /><span className="wide-only">City centre with parking</span><span className="small-only">Central</span></button>}
          {info?.treats && <button className="btn quiet" onClick={() => setTreats(true)}><Beer size={17} /><span className="wide-only">Beer, waffles, chocolate</span><span className="small-only">Treats</span></button>}
          {!at && <button className="btn quiet" onClick={() => setOpen(true)}><SlidersHorizontal size={17} />Filters{chips.length ? ` (${chips.length})` : ''}</button>}
          <Seg label="View" value={view} onChange={actions.setView} options={[{ value: 'map', label: <><MapIcon size={16} />Map</> }, { value: 'grid', label: <><LayoutGrid size={16} />Photos</> }, { value: 'list', label: <><List size={16} />Table</> }]} />
        </div>
        {central && <p className="small chips">Within about 2 miles of the Grand-Place, with the room and two nights' parking coming to £{CENTRAL_MAX} or less. Ferry and fuel are on top, and are in the “all in” price.</p>}
        {info && <p className="small muted chips">{info.intro} <a href={info.show.url} target="_blank" rel="noreferrer">{info.show.text}</a>.</p>}
        {(coll || chips.length > 0) && <div className="row chips">
          {coll && <span className="small muted">{coll.line}</span>}
          {chips.map((x) => <button key={x.label} className="chip" onClick={() => drop(x.clear)}>{x.label}<X size={14} aria-label="Remove" /></button>)}
          {chips.length > 0 && <button className="link small" onClick={clear}>Clear filters</button>}
        </div>}
      </div>

      {view === 'map' ? (
        <div className="finder">
          <div className="finder-list" ref={listEl} onScroll={(e) => { spot = { key: fitKey, top: e.currentTarget.scrollTop } }}>
            <div className="row between finder-top">
              <p className="num" aria-live="polite"><b>{inView && shown.length < list.length ? `${shown.length} of ${list.length} in this part of the map` : places(list.length)}</b></p>
              {sorter}
            </div>
            <p className="small muted share-line">{shared ? 'Shared list: marks appear on both phones.' : 'Choosing with someone?'} <Link to="/shortlist#share">{shared ? 'Manage' : 'Share one list'}</Link></p>
            {!list.length ? empty : !shown.length ? <p className="muted">No places in this part of the map. Zoom out, or press “Show them all”.</p> : (
              <ul>{shown.map((r) => <Line key={r.p.id} r={r} hover={setHot} />)}</ul>
            )}
            {also}
          </div>
          <Suspense fallback={<div className="map-hold" aria-busy="true"><div className="map" /></div>}><CollectionMap rows={list} fitKey={fitKey} hot={hot} onBounds={onBounds} /></Suspense>
        </div>
      ) : (
      <div className="wrap">
        <div className="row between results"><strong className="num" aria-live="polite">{places(list.length)}</strong>{sorter}</div>
        {!list.length ? empty
        : view === 'list' ? (
          <div className="table-x">
            <table className="list num">
              <thead><tr><th><span className="sr">Photo</span></th><th>Place</th><th>Whole trip</th><th>Stay</th><th>Door to door</th><th>Driving</th><th>Road miles</th><th>Guests</th><th>Has</th><th>Your verdict</th></tr></thead>
              <tbody>{list.map((r) => (
                <tr key={r.p.id} className={said[r.p.id] === 'pass' ? 'ruled' : ''}>
                  <td><div className="thumb photo"><Photo p={r.p} w={480} /></div></td>
                  <td style={{ minWidth: '13rem' }}><Link to={`/stay/${r.p.id}`}>{r.p.name}</Link><br /><span className="small muted">{r.p.locality}</span></td>
                  <td><b>{r.p.price.amount == null ? 'Ask' : gbp(r.plan.total)}</b></td><td>{r.p.price.amount == null ? '' : gbp(r.plan.accommodation)}</td>
                  <td>{hm(r.plan.out.elapsedMin)}</td><td>{hm(r.plan.out.driveMin)}</td><td>{miles(r.plan.out.roadKm)}{r.plan.crossing ? (r.plan.crossing.mode === 'ferry' ? ' + ferry' : ' + train') : ''}</td>
                  <td>{review(r.p) ?? 'None'}</td><td className="small">{featureLabels(r.p, 2).join(', ')}</td><td><Verdict p={r.p} /></td>
                </tr>))}</tbody>
            </table>
          </div>
        ) : (
          <div className="grid">{list.map((r, i) => <Card key={r.p.id} row={r} shape={i % 7 === 0 && list.length > 3 ? 'wide' : ''} eager={i < 3} />)}</div>
        )}
        {also}
      </div>
      )}
      </div>

      {info?.treats && <Sheet open={treats} onClose={() => setTreats(false)} title={`Beer, waffles and chocolate in ${info.name}`}><Treats of={info.treats} /></Sheet>}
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
          {rows.some((r) => r.p.tier === 'unverified') && <label className="check"><input type="checkbox" checked={!f.verifiedOnly} onChange={(e) => setFilters({ verifiedOnly: !e.target.checked })} />Places we could not confirm</label>}</div>
      </Sheet>
    </>
  )
}
