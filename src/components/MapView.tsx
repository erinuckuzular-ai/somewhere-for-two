import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import type { Row } from '../lib/data'
import type { Plan } from '../lib/calc'
import { gbp, hm, miles } from '../lib/format'
import { useStore } from '../lib/store'
import { Photo } from './ui'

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

function base(el: HTMLElement) {
  const m = L.map(el, { scrollWheelZoom: false, zoomControl: true }).setView([51.6, 0.2], 6)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, routes by OSRM' }).addTo(m)
  m.on('focus click', () => m.scrollWheelZoom.enable())
  m.on('blur', () => m.scrollWheelZoom.disable())
  return m
}

export function CollectionMap({ rows }: { rows: Row[] }) {
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const group = useRef<L.MarkerClusterGroup | null>(null)
  const route = useRef<L.LayerGroup | null>(null)
  const [sel, setSel] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const favs = useStore((s) => s.favourites)
  const row = rows.find((r) => r.p.id === sel)

  useEffect(() => {
    const m = base(el.current!)
    map.current = m
    PORTS.forEach((p) => L.marker(p.at, { icon: pin(p.name, 'port'), zIndexOffset: -200 }).addTo(m))
    L.marker(HOME, { icon: pin('Islington', 'port') }).addTo(m)
    route.current = L.layerGroup().addTo(m)
    return () => { m.remove(); map.current = null }
  }, [])

  useEffect(() => {
    const m = map.current
    if (!m) return
    if (group.current) m.removeLayer(group.current)
    const g = L.markerClusterGroup({ maxClusterRadius: 44, showCoverageOnHover: false, iconCreateFunction: (c) => L.divIcon({ html: `${c.getChildCount()}`, className: 'cluster' }) })
    rows.forEach((r) =>
      L.marker([r.p.lat, r.p.lng], { icon: pin(r.p.price.amount == null ? 'Ask' : gbp(r.plan.total), favs.includes(r.p.id) ? 'fav' : ''), title: r.p.name, alt: r.p.name })
        .on('click', () => setSel(r.p.id))
        .addTo(g),
    )
    m.addLayer(g)
    group.current = g
  }, [rows, favs])

  useEffect(() => {
    if (rows.length && map.current) map.current.fitBounds(L.latLngBounds(rows.map((r) => [r.p.lat, r.p.lng] as [number, number])), { padding: [40, 40], maxZoom: 9 })
    // Only refit when the set of places changes, not when prices do.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows.map((r) => r.p.id).join()])

  useEffect(() => {
    const layer = route.current
    if (!layer) return
    layer.clearLayers()
    setFailed(false)
    if (!row) return
    let live = true
    row.p.nearby.filter((n) => n.lat && n.lng).forEach((n) => L.marker([n.lat!, n.lng!], { icon: pin(n.name, 'near'), zIndexOffset: -100 }).addTo(layer))
    drawRoute(layer, row.p.id, row.plan)
      .then((pts) => live && map.current?.fitBounds(L.latLngBounds(pts), { padding: [50, 50] }))
      .catch(() => live && setFailed(true))
    return () => { live = false }
  }, [row])

  return (
    <div style={{ position: 'relative' }}>
      <div ref={el} className="map" role="region" aria-label="Map of places" />
      {row && (
        <aside className="map-preview">
          <button className="icon-btn heart" aria-label="Close preview" onClick={() => setSel(null)}><X size={18} /></button>
          <Photo p={row.p} w={480} />
          <h3 style={{ marginTop: '.7rem' }}>{row.p.name}</h3>
          <p className="small">
            {row.p.price.amount == null ? 'Price on request' : `${gbp(row.plan.total)} whole trip, ${gbp(row.plan.accommodation)} stay`}. {hm(row.plan.out.elapsedMin)} door to door, {miles(row.plan.out.roadKm)} road miles.
          </p>
          {failed && <p className="small muted">The route line could not be loaded.</p>}
          <Link className="link" to={`/stay/${row.p.id}`}>Open {row.p.name}</Link>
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
