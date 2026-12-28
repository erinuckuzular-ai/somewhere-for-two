import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useRows } from '../lib/data'
import { defaultSettings as d, defaultWeights, plan, transport } from '../lib/calc'
import { gbp, hm } from '../lib/format'
import { actions, useStore } from '../lib/store'
import type { Weights } from '../lib/types'
import { PageHead, places } from '../components/ui'

const W: [keyof Weights, string][] = [['quality', 'Quality and character'], ['romance', 'Romance and privacy'], ['value', 'Value for money'], ['wellness', 'Wellness and comfort'], ['area', 'Things to do nearby'], ['journey', 'An easy journey'], ['nye', "New Year's Eve itself"]]

function Num({ label, value, base, unit, step = 1, min = 0, max = 9999, onChange }: { label: string; value: number; base: number; unit: string; step?: number; min?: number; max?: number; onChange: (n: number) => void }) {
  return (
    <label className="field"><span>{label}</span>
      <input type="number" inputMode="decimal" value={value} step={step} min={min} max={max} onChange={(e) => { const n = e.target.valueAsNumber; if (Number.isFinite(n) && n >= min && n <= max) onChange(n) }} />
      <span className="small muted">{unit}{value !== base ? `. Yours; ours was ${base}` : ''}</span></label>
  )
}

export default function Budget() {
  const { rows } = useRows()
  const s = useStore((x) => x.settings)
  const w = useStore((x) => x.weights)
  const routes = useStore((x) => x.routeChoice)
  const set = actions.setSettings
  const live = rows.filter((r) => r.rank > 0)
  const by = (b: string) => live.filter((r) => r.plan.budget === b)
  const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)
  const uk = live.filter((r) => r.p.country === 'GB'), eu = live.filter((r) => r.p.country !== 'GB')
  const gap = avg(eu.map((r) => r.plan.transportCost)) - avg(uk.map((r) => r.plan.transportCost))
  const tolls = useMemo(() => live.filter((r) => r.p.journey.kind === 'eu' && r.p.journey.tolls.some((t) => t.alt)).map((r) => {
    const a = plan(r.p, { ...s, avoidTolls: false }, routes[r.p.id]), b = plan(r.p, { ...s, avoidTolls: true }, routes[r.p.id])
    return { r, save: a.total - b.total, min: b.out.elapsedMin - a.out.elapsedMin }
  }), [live, s, routes])
  const top = [...live].sort((a, b) => a.rank - b.rank).slice(0, 8)
  const c = s.crossing !== 'auto' ? transport.crossings.find((x) => x.id === s.crossing) : null
  const extras = s.food + s.activities
  const changed = JSON.stringify({ ...s, budget: 0, softMax: 0 }) !== JSON.stringify({ ...d, budget: 0, softMax: 0 })

  return (
    <>
      <PageHead title="Your money, your priorities">Change anything here and every price, journey time and score on the site follows.</PageHead>
      <div className="wrap budget">
        <div className="stack" style={{ '--s': '2.4rem' } as React.CSSProperties}>
          <section className="stack"><h2>Budget</h2><div className="fields">
            <Num label="Target for the whole trip" unit="£" value={s.budget} base={d.budget} step={10} min={100} onChange={(v) => set({ budget: v, softMax: Math.max(v, s.softMax) })} />
            <Num label="Absolute maximum" unit="£" value={s.softMax} base={d.softMax} step={10} min={100} onChange={(v) => set({ softMax: v })} />
            <Num label="Food allowance" unit="£, shown separately" value={s.food} base={0} step={10} onChange={(v) => set({ food: v })} />
            <Num label="Activities allowance" unit="£, shown separately" value={s.activities} base={0} step={10} onChange={(v) => set({ activities: v })} />
            <Num label="Extra parking" unit="£ per trip" value={s.parkingExtra} base={0} onChange={(v) => set({ parkingExtra: v })} />
          </div></section>
          <section className="stack"><h2>The car</h2><p className="small muted">{transport.vehicle.model}. {transport.vehicle.note}</p><div className="fields">
            <Num label="Fuel economy" unit="miles per gallon" value={s.mpg} base={d.mpg} min={10} max={120} onChange={(v) => set({ mpg: v })} />
            <Num label="UK petrol" unit="£ per litre" value={s.fuelUK} base={d.fuelUK} step={0.01} min={0.5} max={5} onChange={(v) => set({ fuelUK: v })} />
            {(['FR', 'BE', 'NL'] as const).map((k) => <Num key={k} label={`Petrol in ${transport.fuel[k].label}`} unit="€ per litre" value={s.fuelEU[k]} base={d.fuelEU[k]} step={0.01} min={0.5} max={5} onChange={(v) => set({ fuelEU: { ...s.fuelEU, [k]: v } })} />)}
            <Num label="Exchange rate" unit="€ to £1" value={s.fx} base={d.fx} step={0.001} min={0.5} max={2} onChange={(v) => set({ fx: v })} />
          </div></section>
          <section className="stack"><h2>The journey</h2><div className="fields">
            <label className="field"><span>Channel crossing</span><select value={s.crossing} onChange={(e) => set({ crossing: e.target.value })}><option value="auto">Best overall for each place</option>{transport.crossings.map((x) => <option key={x.id} value={x.id}>{x.label}, {gbp(x.price)}</option>)}</select><span className="small muted">Used wherever you haven't picked one on a place's page</span></label>
            {c && <Num label={`${c.label} fare`} unit="£ return" value={s.crossingPrice[c.id] ?? c.price} base={c.price} step={1} onChange={(v) => { const n = { ...s.crossingPrice }; if (v === c.price) delete n[c.id]; else n[c.id] = v; set({ crossingPrice: n }) }} />}
            <Num label="Traffic allowance" unit="% on top of clear roads" value={s.trafficPct} base={d.trafficPct} max={100} onChange={(v) => set({ trafficPct: v })} />
            <Num label="Rest stop" unit="minutes, every 2 h 15 or so" value={s.restStopMin} base={d.restStopMin} max={120} onChange={(v) => set({ restStopMin: v })} />
            <Num label="Spare time at the port" unit="minutes before check-in closes" value={s.bufferMin} base={d.bufferMin} max={240} onChange={(v) => set({ bufferMin: v })} />
            <label className="check"><input type="checkbox" checked={s.avoidTolls} onChange={(e) => set({ avoidTolls: e.target.checked })} />Avoid tolls where there's a free road</label>
          </div>{Object.keys(routes).length > 0 && <button className="link" onClick={() => Object.keys(routes).forEach((id) => actions.setRoute(id, null))}>Forget the crossings I picked on individual places</button>}</section>
          <section className="stack"><h2>What matters most</h2><p className="muted">These weights shape our score out of 100. The scores are our own opinion after reading each listing and are never a stand-in for guest reviews.</p>
            {W.map(([k, l]) => <label key={k} className="field"><span className="row between"><span>{l}</span><span className="num muted">{Math.round((w[k] / (Object.values(w).reduce((a, b) => a + b, 0) || 1)) * 100)}%</span></span><input type="range" min={0} max={50} value={w[k]} onChange={(e) => actions.setWeights({ [k]: +e.target.value })} /></label>)}
            {JSON.stringify(w) !== JSON.stringify(defaultWeights) && <button className="link" onClick={actions.resetWeights}>Back to the original balance</button>}</section>
        </div>

        <aside className="budget-out" aria-live="polite">
          <div className="stack" style={{ '--s': '1.5rem' } as React.CSSProperties}>
            {changed && <p className="notice">You're using your own assumptions in place of our checked figures. The price of each stay has not changed. <button className="link" onClick={actions.resetSettings}>Undo all</button></p>}
            <div className="split-bar num" role="img" aria-label={`${by('within').length} within budget, ${by('slightly-above').length} slightly above, ${by('outside').length} over`}>{(['within', 'slightly-above', 'outside'] as const).map((b) => by(b).length > 0 && <div key={b} className={b} style={{ flexGrow: by(b).length }}>{by(b).length}</div>)}</div>
            <p>{places(by('within').length)} within {gbp(s.budget)}, {by('slightly-above').length} between that and {gbp(s.softMax)}, {by('outside').length} over.{extras > 0 && ` With ${gbp(extras)} for food and activities, ${live.filter((r) => r.plan.totalWithExtras <= s.softMax).length} still come in under ${gbp(s.softMax)}.`}</p>
            <div className="figs num"><div><b>{gbp(gap)}</b><span>saved on travel, on average, by staying in the UK. That's money you could put into a better room.</span></div></div>
            {tolls.length > 0 && <div><h3>Skipping French tolls</h3><ul className="plain small num">{tolls.map(({ r, save, min }) => <li key={r.p.id}><Link to={`/stay/${r.p.id}`}>{r.p.name}</Link>: {save >= 1 ? `saves ${gbp(save)}` : 'saves nothing after fuel'}, adds {hm(Math.max(0, min))} each way</li>)}</ul></div>}
            <div><h3>Your top eight now</h3><ol className="ladder">{top.map((r) => <li key={r.p.id}><span className="num pos">{r.rank}</span><Link to={`/stay/${r.p.id}`}>{r.p.name}</Link><span className="num small muted">{gbp(r.plan.total)}</span><span className="num small">{r.score.total.toFixed(0)}/100</span></li>)}</ol></div>
          </div>
        </aside>
      </div>
    </>
  )
}
