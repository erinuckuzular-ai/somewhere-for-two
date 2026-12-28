import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import type { Row } from '../lib/data'
import type { Plan } from '../lib/calc'
import { featureLabels, gbp, hm } from '../lib/format'
import { actions, useStore } from '../lib/store'
import { Photo, Verdict } from './ui'

const PORTS: { name: string; at: [number, number]; key: string }[] = [
  { name: 'Dover ferries', at: [51.1265, 1.3345], key: 'dover' },
  { name: 'Folkestone LeShuttle', at: [51.0952, 1.1216], key: 'folkestone' },
  { name: 'Calais port', at: [50.9672, 1.8742], key: 'calais' },
  { name: 'Coquelles LeShuttle', at: [50.9362, 1.8113], key: 'coquelles' },
  { name: 'Dunkirk ferries', at: [51.0192, 2.1972], key: 'dunkirk' },
]
const HOME: [number, number] = [51.5416, -0.1031]
type Geo = Record<string, { out: [number, number][]; back: [number, number][] }>

const cache = new Map<string, Promise<unknown>>()
const load = <T,>(name: string): Promise<T> => {
  if (!cache.has(name))
    cache.set(name, fetch(`${import.meta.env.BASE_URL}routes/${name}.json`).then((r) => { if (!r.ok) throw new Error('route'); return r.json() }))
  return cache.get(name)! as Promise<T>
}

/** Draws the real computed road route. The crossing is a dashed sea link between terminals, never a road. */
async function drawRoute(layer: L.LayerGroup, id: string, pl: Plan, dir: 'out' | 'back' = 'out') {
  const css = getComputedStyle(document.documentElement)
  const road = { color: '#1e3a2d', weight: 4, opacity: 0.9 }
  const pts: [number, number][] = []
  const add = (g: [number, number][]) => { L.polyline(g, road).addTo(layer); pts.push(...g) }
  if (!pl.crossing) {
    const g = await load<{ out: [number, number][]; back: [number, number][] }>(id)
    add(g[dir])
  } else {
    const [uk, eu] = await Promise.all([load<Geo>('_uk'), load<Geo>(id)])
    add(uk[pl.crossing.ukPort][dir])
    add(eu[pl.crossing.euPort][dir])
    const a = PORTS.find((x) => x.key === pl.crossing!.ukPort)!.at
    const b = PORTS.find((x) => x.key === pl.crossing!.euPort)!.at
    L.polyline([a, b], { color: css.getPropertyValue('--water').trim() || '#5d7f87', weight: 3, dashArray: '3 7' }).bindTooltip(pl.crossing.mode === 'ferry' ? 'Ferry crossing' : 'LeShuttle, under the sea').addTo(layer)
  }
  return pts
}

const pin = (text: string, cls = '') => L.divIcon({ className: '', html: `<div class="pin ${cls}">${text.replace(/[<>&]/g, '')}</div>`, iconSize: [0, 0], iconAnchor: [18, 14] })

const tiles = () => L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, routes by OSRM' })

function base(el: HTMLElement) {
  const m = L.map(el, { scrollWheelZoom: false, zoomControl: true }).setView([51.6, 0.2], 6)
  tiles().addTo(m)
  m.on('focus click', () => m.scrollWheelZoom.enable())
  m.on('blur', () => m.scrollWheelZoom.disable())
  return m
}

// Where the map was left, so coming back from a place doesn't lose your spot.
let left: { key: string; center: L.LatLng; zoom: number; sel: string | null; moved: boolean } | null = null

interface Pinned { row: Row; el: HTMLElement; marker: L.Marker }
type Box = [number, number, number, number]
const hits = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]

/** Every place stays visible: prices where there is room, small dots where there isn't. */
function arrange(m: L.Map, pins: Pinned[], order: (p: Pinned) => number) {
  const taken: Box[] = []
  const dots: Pinned[] = []
  const size = m.getSize()
  const half = size.x < 600 ? 6 : 8 // dots sit closer together on a phone
  for (const p of [...pins].sort((x, y) => order(x) - order(y))) {
    const at = m.latLngToContainerPoint(p.marker.getLatLng())
    const w = p.el.dataset.w ? +p.el.dataset.w : 52
    const box: Box = [at.x - w / 2 - 2, at.y - 15, at.x + w / 2 + 2, at.y + 15]
    p.el.style.translate = ''
    if (taken.some((t) => hits(t, box))) dots.push(p)
    else { taken.push(box); p.el.classList.remove('as-dot') }
  }
  for (const p of dots) {
    p.el.classList.add('as-dot')
    const at = m.latLngToContainerPoint(p.marker.getLatLng())
    if (at.x < -60 || at.y < -60 || at.x > size.x + 60 || at.y > size.y + 60) continue
    let dx = 0, dy = 0
    // Nudge a dot out from under its neighbours, a few pixels at a time.
    for (let k = 0; k < 90; k++) {
      const r = k ? 3 * Math.sqrt(k) * 1.6 : 0, t = k * 2.4
      const x = r * Math.cos(t), y = r * Math.sin(t)
      const box: Box = [at.x + x - half, at.y + y - half, at.x + x + half, at.y + y + half]
      if (!taken.some((q) => hits(q, box))) { dx = x; dy = y; taken.push(box); break }
    }
    p.el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`
  }
}

export function CollectionMap({ rows, fitKey, hot, onBounds }: { rows: Row[]; fitKey: string; hot: string | null; onBounds: (inView: ((r: Row) => boolean) | null) => void }) {
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const pins = useRef(new Map<string, Pinned>())
  const pinLayer = useRef<L.LayerGroup | null>(null)
  const route = useRef<L.LayerGroup | null>(null)
  const auto = useRef(false) // true while we are moving the map, not you
  const moved = useRef(false)
  const back = useRef(left && left.key === fitKey ? left : null)
  const [sel, setSel] = useState<string | null>(back.current?.sel ?? null)
  const [failed, setFailed] = useState(false)
  const said = useStore((s) => s.ratings.us)
  const seen = useStore((s) => s.seen)
  const row = rows.find((r) => r.p.id === sel)
  const now = useRef({ rows, sel, said, onBounds, fitKey })
  now.current = { rows, sel, said, onBounds, fitKey }

  const tidy = () => {
    const m = map.current
    if (!m) return
    const { sel, said } = now.current
    arrange(m, [...pins.current.values()], (p) => (p.row.p.id === sel ? -2000 : said[p.row.p.id] === 'love' ? -1000 : said[p.row.p.id] === 'pass' ? 1000 : 0) + p.row.rank)
  }
  const report = () => {
    const b = map.current?.getBounds()
    now.current.onBounds(moved.current && b ? (r) => b.contains([r.p.lat, r.p.lng]) : null)
  }
  const fit = () => {
    const m = map.current, rs = now.current.rows
    if (!m || !rs.length) return
    auto.current = true
    m.fitBounds(L.latLngBounds(rs.map((r) => [r.p.lat, r.p.lng] as [number, number])), { paddingTopLeft: [40, 40], paddingBottomRight: [40, 30], maxZoom: 10, animate: false })
    auto.current = false
    moved.current = false
    tidy()
    report()
  }

  useEffect(() => {
    const m = L.map(el.current!, { zoomSnap: 0.25, zoomDelta: 1, wheelPxPerZoomLevel: 90, zoomControl: false }).setView([51.6, 0.2], 6)
    L.control.zoom({ position: 'bottomright' }).addTo(m)
    tiles().addTo(m)
    map.current = m
    L.marker(HOME, { icon: pin('Islington', 'port'), interactive: false, keyboard: false, zIndexOffset: -300 }).addTo(m)
    route.current = L.layerGroup().addTo(m)
    pinLayer.current = L.layerGroup().addTo(m)
    if (back.current) {
      auto.current = true
      m.setView(back.current.center, back.current.zoom, { animate: false })
      auto.current = false
      moved.current = back.current.moved
    }
    m.on('moveend', () => { tidy(); if (!auto.current) { moved.current = true; report() } })
    m.on('click', () => setSel(null))
    const ro = new ResizeObserver(() => {
      auto.current = true
      m.invalidateSize({ pan: false })
      auto.current = false
      if (moved.current) tidy()
      else fit()
    })
    ro.observe(el.current!)
    return () => {
      left = { key: now.current.fitKey, center: m.getCenter(), zoom: m.getZoom(), sel: now.current.sel, moved: moved.current }
      ro.disconnect()
      m.remove()
      map.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const g = pinLayer.current!
    g.clearLayers()
    pins.current.clear()
    rows.forEach((r) => {
      const id = r.p.id
      const text = r.p.price.amount == null ? 'Ask' : gbp(r.plan.total)
      const verdict = said[id]
      const cls = [verdict ?? '', !verdict && seen.includes(id) ? 'seen' : ''].join(' ')
      const word = verdict ? { love: 'Loved. ', maybe: 'Maybe. ', pass: 'Ruled out. ' }[verdict] : ''
      const marker = L.marker([r.p.lat, r.p.lng], { icon: L.divIcon({ className: 'spot', html: `<div class="pin ${cls}">${text}</div>`, iconSize: [0, 0] }), title: `${r.p.name}, ${text}`, alt: `${word}${r.p.name}, ${text} for the whole trip`, riseOnHover: true })
        .on('click', () => { setSel(id); actions.see(id) })
        .addTo(g)
      const inner = marker.getElement()!.firstElementChild as HTMLElement
      inner.dataset.w = String(inner.offsetWidth || 52)
      pins.current.set(id, { row: r, el: inner, marker })
    })
    tidy()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, said, seen])

  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; if (back.current) { report(); return } }
    fit()
    // Refit when the filters change, not when you mark a place or a price updates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey])

  useEffect(() => {
    pins.current.forEach((p, id) => {
      p.el.classList.toggle('on', id === sel)
      p.el.classList.toggle('hot', id === hot)
      p.marker.setZIndexOffset(id === sel || id === hot ? 1000 : 0)
    })
  }, [sel, hot, rows, said, seen])
  useEffect(() => {
    const m = map.current, p = sel ? pins.current.get(sel) : null
    if (m && p) {
      // Keep the chosen pin clear of the card that opens for it.
      const at = m.latLngToContainerPoint(p.marker.getLatLng()), size = m.getSize()
      const card = el.current!.parentElement!.querySelector<HTMLElement>('.map-preview')
      const top = card ? card.offsetTop : size.y
      if (card && at.y > top - 25 && at.x < card.offsetLeft + card.offsetWidth + 35) {
        auto.current = true
        m.panBy([0, at.y - top + 60], { animate: false })
        auto.current = false
      }
    }
    tidy()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel])

  const planId = row?.plan.crossing?.id
  useEffect(() => {
    const layer = route.current!
    layer.clearLayers()
    setFailed(false)
    if (!row) return
    let live = true
    if (row.plan.crossing) PORTS.filter((x) => x.key === row.plan.crossing!.ukPort || x.key === row.plan.crossing!.euPort).forEach((x) => L.marker(x.at, { icon: pin(x.name, 'port'), interactive: false, keyboard: false, zIndexOffset: -200 }).addTo(layer))
    const draft = L.layerGroup()
    drawRoute(draft, row.p.id, row.plan).then(() => { if (live) draft.addTo(layer) }).catch(() => live && setFailed(true))
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [row?.p.id, planId])

  return (
    <div className="map-hold">
      <div ref={el} className="map" role="region" aria-label="Map of places" />
      <button className="btn quiet whole" onClick={fit}>Show them all</button>
      {row && (
        <aside className="map-preview" aria-label={row.p.name}>
          <button className="icon-btn heart" aria-label="Close" onClick={() => setSel(null)}><X size={18} /></button>
          <Link to={`/stay/${row.p.id}`}><Photo key={row.p.id} p={row.p} w={480} eager /></Link>
          <div>
            <h3><Link to={`/stay/${row.p.id}`}>{row.p.name}</Link></h3>
            <p className="small num"><b>{row.p.price.amount == null ? 'Price on request' : `${gbp(row.plan.total)} all in`}</b>, {hm(row.plan.out.elapsedMin)} door to door</p>
            <p className="small muted">{featureLabels(row.p, 3).join(', ')}</p>
            {failed && <p className="small muted">The route line could not be loaded.</p>}
            <Verdict p={row.p} />
          </div>
        </aside>
      )}
    </div>
  )
}

export function RouteMap({ row }: { row: Row }) {
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const layer = useRef<L.LayerGroup | null>(null)
  const [failed, setFailed] = useState(false)
  const { p, plan: pl } = row
  useEffect(() => {
    const m = base(el.current!)
    map.current = m
    layer.current = L.layerGroup().addTo(m)
    return () => { m.remove(); map.current = null }
  }, [])
  const cid = pl.crossing?.id
  useEffect(() => {
    const g = layer.current!
    g.clearLayers()
    let live = true
    L.marker(HOME, { icon: pin('Islington', 'port') }).addTo(g)
    L.marker([p.lat, p.lng], { icon: pin(p.name) }).addTo(g)
    if (pl.crossing) PORTS.filter((x) => x.key === pl.crossing!.ukPort || x.key === pl.crossing!.euPort).forEach((x) => L.marker(x.at, { icon: pin(x.name, 'port') }).addTo(g))
    p.nearby.filter((n) => n.lat && n.lng).forEach((n) => L.marker([n.lat!, n.lng!], { icon: pin(n.name, 'near'), zIndexOffset: -100 }).addTo(g))
    drawRoute(g, p.id, pl).then((pts) => live && map.current?.fitBounds(L.latLngBounds(pts), { padding: [30, 30] })).catch(() => live && setFailed(true))
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.id, cid])
  const dest = `${p.lat},${p.lng}`
  return (
    <div>
      <div ref={el} className="map short" role="region" aria-label={`Route to ${p.name}`} />
      <p className="small muted" style={{ marginTop: '.6rem' }}>
        {failed ? 'The route line could not be loaded. ' : ''}{p.coordsNote}. <a href={`https://www.google.com/maps/dir/?api=1&origin=Islington,London&destination=${dest}&travelmode=driving`} target="_blank" rel="noreferrer">Live directions in Google Maps</a>
      </p>
    </div>
  )
}
