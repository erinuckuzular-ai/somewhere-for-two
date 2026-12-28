import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useRows, type Row } from '../lib/data'
import { featureLabels, gbp, hm, miles, review } from '../lib/format'
import { actions, useStore } from '../lib/store'
import { PageHead, Photo } from '../components/ui'

/** Says plainly what the dearer place has that the cheapest does not. */
function buys(cheap: Row, r: Row): string {
  const more = r.plan.total - cheap.plan.total
  const mine = featureLabels(r.p, 12).map((x) => x.toLowerCase())
  const theirs = featureLabels(cheap.p, 12).map((x) => x.toLowerCase())
  const extra = mine.filter((x) => !theirs.includes(x))
  // Swapping a shared tub or sauna for a private one is a gain, not a loss.
  const lose = theirs.filter((x) => !mine.includes(x) && !mine.includes(x.replace('shared', 'private')))
  const t = r.plan.out.elapsedMin - cheap.plan.out.elapsedMin
  const bits = [extra.length ? `adds ${extra.join(', ')}` : 'adds no extra facilities']
  if (Math.abs(t) >= 15) bits.push(t < 0 ? `saves ${hm(-t)} each way` : `costs ${hm(t)} more travel each way`)
  if (lose.length) bits.push(`gives up ${lose.join(', ')}`)
  const q = r.p.assessment.quality - cheap.p.assessment.quality
  if (q >= 1) bits.push('and is a noticeably better place to stay, in our view')
  return `${gbp(more)} more ${bits.join('; ')}.`
}

export default function Compare() {
  const { map, rows } = useRows()
  const ids = useStore((s) => s.compare)
  const favs = useStore((s) => s.favourites)
  const cols = ids.map((id) => map.get(id)).filter((r): r is Row => !!r)
  const rest = rows.filter((r) => !ids.includes(r.p.id) && r.rank > 0).sort((a, b) => Number(favs.includes(b.p.id)) - Number(favs.includes(a.p.id)) || a.p.name.localeCompare(b.p.name))
  const line = (label: string, get: (r: Row) => ReactNode, num?: (r: Row) => number, low = true) => {
    const vals = cols.map(get)
    const same = cols.length > 1 && vals.every((v) => String(v) === String(vals[0]))
    const nums = num ? cols.map(num) : []
    const top = num && !same ? (low ? Math.min(...nums) : Math.max(...nums)) : null
    return <tr key={label} className={same ? 'same' : ''}><th scope="row">{label}</th>{cols.map((r, i) => <td key={r.p.id} className={top != null && nums[i] === top ? 'best' : ''}>{vals[i]}</td>)}</tr>
  }
  const cheap = [...cols].sort((a, b) => a.plan.total - b.plan.total)[0]
  const w = (r: Row, k: 'hotTub' | 'sauna') => ({ private: 'Private', shared: 'Shared', none: 'No' })[r.p.features[k] ?? 'none']
  return (
    <>
      <PageHead title="Side by side">Up to four places at once. Rows where they are all the same are faded.</PageHead>
      <div className="wrap stack" style={{ '--s': '2rem' } as React.CSSProperties}>
        <label className="field" style={{ maxWidth: '26rem' }}><span>Add a place</span>
          <select value="" disabled={ids.length >= 4} onChange={(e) => e.target.value && actions.toggleCompare(e.target.value)}><option value="">{ids.length >= 4 ? 'Four is the most you can compare' : 'Choose a place'}</option>{rest.map((r) => <option key={r.p.id} value={r.p.id}>{favs.includes(r.p.id) ? '♥ ' : ''}{r.p.name}, {gbp(r.plan.total)}</option>)}</select></label>
        {!cols.length ? <div className="empty stack"><h2>Nothing to compare yet</h2><p>Add two or more above, or start from your favourites.</p>{favs.length > 1 && <button className="btn solid" onClick={() => actions.setCompare(favs)}>Compare my favourites</button>}</div> : <>
          <div className="table-x"><table className="cmp num" style={{ minWidth: `${10 + cols.length * 13}rem` }}>
            <thead><tr><td />{cols.map((r) => <th key={r.p.id} scope="col"><Link to={`/stay/${r.p.id}`}><Photo p={r.p} w={480} eager /><h3>{r.p.name}</h3></Link><button className="link small" onClick={() => actions.toggleCompare(r.p.id)}>Remove</button></th>)}</tr></thead>
            <tbody>
              {line('Whole trip', (r) => gbp(r.plan.total), (r) => r.plan.total)}
              {line('The stay', (r) => gbp(r.plan.accommodation), (r) => r.plan.accommodation)}
              {line('Getting there and back', (r) => gbp(r.plan.transportCost), (r) => r.plan.transportCost)}
              {line('Door to door', (r) => hm(r.plan.out.elapsedMin), (r) => r.plan.out.elapsedMin)}
              {line('At the wheel', (r) => hm(r.plan.out.driveMin), (r) => r.plan.out.driveMin)}
              {line('Road miles, one way', (r) => String(miles(r.plan.out.roadKm)), (r) => r.plan.out.roadKm)}
              {line('Crossing', (r) => (r.plan.crossing ? `${r.plan.crossing.mode === 'ferry' ? 'Ferry' : 'LeShuttle'}, ${hm(r.plan.out.crossingMin)}` : 'None'))}
              {line('Tolls and charges', (r) => gbp(r.plan.tollTotal), (r) => r.plan.tollTotal)}
              {line('Our view of quality', (r) => `${r.p.assessment.quality}/10`, (r) => r.p.assessment.quality, false)}
              {line('Guest reviews', (r) => `${review(r.p) ?? 'None'}${r.p.reviews.count ? ` (${r.p.reviews.count})` : ''}`)}
              {line('Privacy', (r) => r.p.privacy)}
              {line('Hot tub', (r) => w(r, 'hotTub'))}{line('Sauna', (r) => w(r, 'sauna'))}
              {line('Fire', (r) => ({ private: 'Your own', shared: 'In the lounge', outdoor: 'Outside', none: 'No' })[r.p.features.fireplace ?? 'none'])}
              {line('Bathroom', (r) => [r.p.room.bathroom, r.p.features.bathtub ? 'with a bath' : ''].filter(Boolean).join(', '))}
              {line('Bed', (r) => r.p.room.bed ?? 'Not stated')}
              {line('Parking', (r) => r.p.parking ?? 'Not stated')}
              {line('Close by', (r) => r.p.nearby.slice(0, 3).map((n) => n.name).join(', ') || 'Not researched')}
              {line('New Year’s Eve', (r) => r.p.nye.summary ?? 'Quiet')}
              {line('Biggest drawback', (r) => r.p.drawbacks[0])}
            </tbody></table></div>
          {cols.length > 1 && <section className="prose"><h2>What the extra money buys</h2><p>{cheap.p.name} is the cheapest at {gbp(cheap.plan.total)}. Cheapest is not the same as best, so:</p>{cols.filter((r) => r !== cheap).map((r) => <p key={r.p.id}><strong>{r.p.name}:</strong> {buys(cheap, r)}</p>)}</section>}
          <button className="link" onClick={() => actions.setCompare([])}>Clear the table</button></>}
      </div>
    </>
  )
}
