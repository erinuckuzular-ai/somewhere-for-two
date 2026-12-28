import type { Row } from '../lib/data'
import { itinerary } from '../lib/itinerary'

export default function Itinerary({ row }: { row: Row }) {
  return (
    <div className="itin">
      {itinerary(row).map((d) => (
        <section key={d.date}>
          <h3>{d.date}</h3>
          <ol>
            {d.steps.map((s, i) => (
              <li key={i}>
                <time className="num">{s.time}</time>
                <div><h4>{s.title}</h4><p className="small muted">{s.detail}</p></div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}
