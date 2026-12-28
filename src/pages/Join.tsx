import { useEffect, useRef } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { joinList, sharedCode, validCode } from '../lib/sync'
import { PageHead } from '../components/ui'

/** Where a private link lands. Nothing joins until somebody presses the button. */
export default function Join() {
  const { code = '' } = useParams()
  const go = useNavigate()
  const had = useRef(sharedCode())
  const same = had.current === code
  useEffect(() => { document.title = 'Join the shared list · Somewhere for Two' }, [])
  if (!validCode(code)) return <><PageHead title="That link is incomplete">Ask for it again and copy the whole thing.</PageHead><div className="wrap"><Link className="btn solid" to="/places">Look at the places</Link></div></>
  return (
    <>
      <PageHead title={same ? "You're already sharing" : 'One list, two phones'}>{same ? 'Anything either of you marks shows up for you both.' : 'Join, and every Love, Maybe, No and note shows up on both phones within a few seconds.'}</PageHead>
      <div className="wrap stack prose">
        {!same && had.current && <p className="notice warn">This phone already shares a different list. Joining moves it to this one, along with the marks you've made.</p>}
        {!same && <p>Marks you've already made on this phone are added to the shared list.</p>}
        <div className="row"><button className="btn solid" onClick={() => { joinList(code); go('/places', { replace: true }) }}>{same ? 'Go to the map' : 'Join the shared list'}</button></div>
      </div>
    </>
  )
}
