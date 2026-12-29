import { Component, Fragment, lazy, Suspense, useEffect, useRef, type ReactNode } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import { Heart, Layers, Map as MapIcon, Scale, Users } from 'lucide-react'
import { actions, useStore } from './lib/store'
import { meta } from './lib/data'
import { checkedAt } from './lib/format'
import { CITIES, city } from './lib/cities'
import Home from './pages/Home'
import Places from './pages/Places'
import Stay from './pages/Stay'

const Decide = lazy(() => import('./pages/Decide'))
const Couples = lazy(() => import('./pages/Couples'))
const HeadToHead = lazy(() => import('./pages/HeadToHead'))
const Compare = lazy(() => import('./pages/Compare'))
const Budget = lazy(() => import('./pages/Budget'))
const Shortlist = lazy(() => import('./pages/Shortlist'))
const Spin = lazy(() => import('./pages/Spin'))
const Join = lazy(() => import('./pages/Join'))
const Guide = lazy(() => import('./pages/Guide'))

const MAIN = [['/places', 'Map'], ['/decide', 'Decide'], ['/couples', 'Couples'], ['/shortlist', 'Shortlist']]
const BELGIUM = CITIES.map((c) => [`/${c}`, city[c].title])
const EXTRA = [['/spin', 'Spin the wheel'], ['/head-to-head', 'Head to head'], ['/compare', 'Compare'], ['/budget', 'Budget'], ['/guide', 'Our picks']]
const LINKS = [MAIN[0], ...BELGIUM, ...MAIN.slice(1), ...EXTRA]
const EDITIONS = [['quarterly', 'Quarterly'], ['almanac', 'Almanac'], ['lamplight', 'Lamplight']]

/** If one page fails, say so and keep the rest of the site working. */
class Guard extends Component<{ children: ReactNode; at: string }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidUpdate(prev: { at: string }) { if (prev.at !== this.props.at && this.state.failed) this.setState({ failed: false }) }
  render() {
    return this.state.failed ? <div className="wrap empty stack"><h1>This page didn't load</h1><p>Your choices are safe. Try reloading, or go back to the places.</p><div className="row"><button className="btn solid" onClick={() => location.reload()}>Reload</button><Link className="btn" to="/places">All the places</Link></div></div> : this.props.children
  }
}

function More() {
  const { pathname } = useLocation()
  return <details className="more" key={pathname}><summary>More</summary><div>{EXTRA.map(([to, l]) => <NavLink key={to} to={to}>{l}</NavLink>)}</div></details>
}

function Tray() {
  const ids = useStore((s) => s.compare)
  const { pathname } = useLocation()
  if (!ids.length || pathname === '/compare') return null
  return <div className="tray"><div className="wrap"><span>{ids.length === 1 ? 'One place to compare. Add another.' : `${ids.length} places to compare`}</span><span className="row"><button className="link small" onClick={() => actions.setCompare([])}>Clear</button><Link className="btn" to="/compare">Compare</Link></span></div></div>
}

export default function App() {
  const { pathname } = useLocation()
  const edition = useStore((s) => s.edition)
  const saved = useStore((s) => s.favourites.length)
  const how = useNavigationType()
  // Going back puts you where you were; anything else starts at the top.
  const spots = useRef<Record<string, number>>({})
  useEffect(() => {
    window.scrollTo({ top: how === 'POP' ? (spots.current[pathname] ?? 0) : 0, behavior: 'instant' })
    const note = () => { spots.current[pathname] = window.scrollY }
    window.addEventListener('scroll', note, { passive: true })
    return () => window.removeEventListener('scroll', note)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])
  useEffect(() => {
    document.documentElement.dataset.edition = edition
    if (edition === 'almanac') import('./styles/almanac')
  }, [edition])
  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
      <header className="top"><div className="wrap top-in"><Link className="brand" to="/">Somewhere for Two</Link><nav className="nav" aria-label="Main">{MAIN.map(([to, l], i) => <Fragment key={to}><NavLink to={to}>{l}{to === '/shortlist' && saved > 0 ? ` (${saved})` : ''}</NavLink>{i === 0 && <Link to="/brussels" className={BELGIUM.some(([x]) => x === pathname) ? 'active' : ''}>Belgium</Link>}</Fragment>)}<More /></nav><span className="more-sm"><More /></span></div></header>
      <main id="main" tabIndex={-1} style={{ outline: 'none' }}>
        <Guard at={pathname}><Suspense fallback={<div className="wrap empty" aria-busy="true"><p className="muted">Loading…</p></div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/places" element={<Places key="main" />} />
            {CITIES.map((c) => <Route key={c} path={`/${c}`} element={<Places key={c} at={c} />} />)}
            <Route path="/stay/:id" element={<Stay />} />
            <Route path="/decide" element={<Decide />} />
            <Route path="/couples" element={<Couples />} />
            <Route path="/spin" element={<Spin />} />
            <Route path="/head-to-head" element={<HeadToHead />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/budget" element={<Budget />} />
            <Route path="/shortlist" element={<Shortlist />} />
            <Route path="/guide" element={<Guide />} />
            <Route path="/join/:code" element={<Join />} />
            <Route path="*" element={<div className="wrap empty stack"><h1>Wrong turning</h1><p>There's nothing at this address.</p><Link className="btn solid" to="/">Back to the start</Link></div>} />
          </Routes>
        </Suspense></Guard>
      </main>
      <Tray />
      <footer className="foot"><div className="wrap foot-grid">
        <div className="stack"><p className="brand">Somewhere for Two</p><p className="small prose">Prices and availability were read on {checkedAt(meta.builtAt).split(',')[0]} and can change at any time. Photographs belong to the owners and platforms credited on each page and are shown from their servers. This site takes no bookings.</p></div>
        <ul>{LINKS.map(([to, l]) => <li key={to}><Link to={to}>{l}</Link></li>)}</ul>
        <div className="stack"><p>Look and feel</p><div className="seg" role="group" aria-label="Look and feel">{EDITIONS.map(([k, l]) => <button key={k} aria-pressed={edition === k} onClick={() => actions.setEdition(k)}>{l}</button>)}</div></div>
      </div></footer>
      <nav className="tabs" aria-label="Main, mobile">
        <NavLink to="/places"><MapIcon size={20} />Map</NavLink><NavLink to="/decide"><Layers size={20} />Decide</NavLink><NavLink to="/couples"><Users size={20} />Couples</NavLink><NavLink to="/compare"><Scale size={20} />Compare</NavLink><NavLink to="/shortlist"><Heart size={20} />Shortlist</NavLink>
      </nav>
    </>
  )
}
