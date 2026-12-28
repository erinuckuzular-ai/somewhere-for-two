import { Component, lazy, Suspense, useEffect, type ReactNode } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { Compass, Heart, Layers, Scale, Users } from 'lucide-react'
import { actions, useStore } from './lib/store'
import { meta } from './lib/data'
import { checkedAt } from './lib/format'
import Home from './pages/Home'
import Places from './pages/Places'
import Stay from './pages/Stay'

const Decide = lazy(() => import('./pages/Decide'))
const Couples = lazy(() => import('./pages/Couples'))
const HeadToHead = lazy(() => import('./pages/HeadToHead'))
const Compare = lazy(() => import('./pages/Compare'))
const Budget = lazy(() => import('./pages/Budget'))
const Shortlist = lazy(() => import('./pages/Shortlist'))
const Guide = lazy(() => import('./pages/Guide'))

const LINKS = [['/places', 'Places'], ['/decide', 'Decide'], ['/couples', 'Couples'], ['/head-to-head', 'Head to head'], ['/compare', 'Compare'], ['/budget', 'Budget'], ['/guide', 'Our picks'], ['/shortlist', 'Shortlist']]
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
  return <details className="more" key={pathname}><summary>More</summary><div>{[['/head-to-head', 'Head to head'], ['/budget', 'Budget'], ['/guide', 'Our picks']].map(([to, l]) => <NavLink key={to} to={to}>{l}</NavLink>)}</div></details>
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
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])
  useEffect(() => {
    document.documentElement.dataset.edition = edition
    if (edition === 'almanac') import('./styles/almanac')
  }, [edition])
  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
      <header className="top"><div className="wrap top-in"><Link className="brand" to="/">Somewhere for Two</Link><nav className="nav" aria-label="Main">{LINKS.map(([to, l]) => <NavLink key={to} to={to}>{l}</NavLink>)}</nav><More /></div></header>
      <main id="main" tabIndex={-1} style={{ outline: 'none' }}>
        <Guard at={pathname}><Suspense fallback={<div className="wrap empty" aria-busy="true"><p className="muted">Loading…</p></div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/places" element={<Places />} />
            <Route path="/stay/:id" element={<Stay />} />
            <Route path="/decide" element={<Decide />} />
            <Route path="/couples" element={<Couples />} />
            <Route path="/head-to-head" element={<HeadToHead />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/budget" element={<Budget />} />
            <Route path="/shortlist" element={<Shortlist />} />
            <Route path="/guide" element={<Guide />} />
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
        <NavLink to="/places"><Compass size={20} />Places</NavLink><NavLink to="/decide"><Layers size={20} />Decide</NavLink><NavLink to="/couples"><Users size={20} />Couples</NavLink><NavLink to="/compare"><Scale size={20} />Compare</NavLink><NavLink to="/shortlist"><Heart size={20} />Shortlist</NavLink>
      </nav>
    </>
  )
}
