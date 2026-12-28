import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { createList, inviteUrl, leaveList, useSync } from '../lib/sync'
import { copy } from './ui'

const SAYS = { off: '', ok: 'Up to date. Marks made on either phone appear on both.', waiting: 'Connecting. Anything you mark is kept and sent as soon as it can be.', offline: "You're offline. Anything you mark is kept and sent when you're back." }

/** Start, or manage, one list that follows both phones. */
export default function Sharing() {
  const { status, code } = useSync()
  const [msg, setMsg] = useState('')
  const [leaving, setLeaving] = useState(false)
  const el = useRef<HTMLElement>(null)
  const { hash } = useLocation()
  useEffect(() => { if (hash === '#share') setTimeout(() => el.current?.scrollIntoView({ block: 'center' }), 60) }, [hash])
  const invite = async () => {
    const url = inviteUrl(code ?? createList())
    if (navigator.share) { try { await navigator.share({ title: 'Somewhere for Two', text: 'Open this to share one list with me:', url }); return } catch (e) { if ((e as Error).name === 'AbortError') return } }
    setMsg((await copy(url)) ? 'Link copied. Send it to the other phone.' : `Copy this link: ${url}`)
  }
  return (
    <section ref={el} className="stack prose" style={{ '--s': '.7rem', marginTop: '2.5rem' } as React.CSSProperties}>
      <h3>{code ? "You're sharing one list" : 'Share one list between two phones'}</h3>
      <p className="small">{code ? SAYS[status] || SAYS.waiting : 'When one of you loves a place, it appears for you both. Notes too.'}</p>
      <div className="row"><button className={code ? 'btn' : 'btn solid'} onClick={invite}>{code ? 'Send the private link' : 'Start sharing'}</button>{code && !leaving && <button className="link small" onClick={() => setLeaving(true)}>Stop sharing on this phone</button>}</div>
      {leaving && code && <p className="small">Your marks stay on both phones but stop following each other. <button className="link" onClick={() => { leaveList(); setLeaving(false); setMsg('') }}>Stop sharing</button> <button className="link" onClick={() => setLeaving(false)}>Keep sharing</button></p>}
      {msg && <p role="status" className="small" style={{ overflowWrap: 'anywhere' }}>{msg}</p>}
      {code && <p className="small muted">Anyone with the link can see and change the list, so send it only to each other.</p>}
    </section>
  )
}
