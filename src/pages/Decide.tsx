import { Link } from 'react-router-dom'
import { byId } from '../lib/data'
import { actions, useStore } from '../lib/store'
import type { Rating } from '../lib/types'
import { useSync } from '../lib/sync'
import Deck, { ratingWord } from '../components/Deck'
import { PageHead } from '../components/ui'

export function RatedList({ who }: { who: 'us' | 'a' | 'b' }) {
  const ratings = useStore((s) => s.ratings[who])
  const entries = Object.entries(ratings).filter(([id]) => byId.has(id))
  if (!entries.length) return null
  return (
    <div className="rated">
      {(['love', 'maybe', 'pass'] as Rating[]).map((r) => {
        const ids = entries.filter(([, x]) => x === r).map(([id]) => id)
        return (
          <details key={r} open={r !== 'pass'}>
            <summary>{ratingWord[r]} <span className="num muted">{ids.length}</span></summary>
            <ul>{ids.map((id) => (
              <li key={id} className="row between">
                <Link to={`/stay/${id}`}>{byId.get(id)!.name}</Link>
                <span className="row small" style={{ gap: '.9rem' }}>
                  {(['love', 'maybe', 'pass'] as Rating[]).filter((x) => x !== r).map((x) => <button key={x} className="link" onClick={() => actions.rate(who, id, x)}>{ratingWord[x]}</button>)}
                  <button className="link" onClick={() => actions.unrate(who, id)}>Ask again</button>
                </span>
              </li>))}</ul>
            {!ids.length && <p className="small muted">None yet.</p>}
          </details>
        )
      })}
    </div>
  )
}

export default function Decide() {
  const ratings = useStore((s) => s.ratings.us)
  const shared = useSync().code
  const loved = Object.values(ratings).filter((r) => r !== 'pass').length
  return (
    <>
      <PageHead title="One at a time">{Object.keys(ratings).length ? '' : 'Go with your gut. Your answers are kept, so you can stop and come back.'}</PageHead>
      <div className="wrap">
        <Deck who="us" onEmpty={
          <div className="empty stack"><h2>That's all of them</h2><p>{loved} still in the running. Next, set them against each other.</p>
            <div className="row"><Link className="btn solid" to="/head-to-head">Go head to head</Link><Link className="btn" to="/shortlist">See the shortlist</Link></div></div>} />
        <section className="section"><h2>What you've said so far</h2>
          {Object.keys(ratings).length ? <><RatedList who="us" /><button className="link" onClick={() => actions.resetRatings('us')}>Clear all answers{shared ? ' on both phones' : ''} and start again</button></> : <p className="muted">Nothing yet.</p>}
        </section>
      </div>
    </>
  )
}
