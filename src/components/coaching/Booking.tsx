import { lazy, Suspense, useRef, useState } from 'react'
import { CAL_USERNAME, CONTACT_EMAIL, SESSIONS, isBookable, type Session } from '../../data/coaching'
import { track } from '../../utils/coachingTrack'

const CalEmbed = lazy(() => import('./CalEmbed'))

const MAILTO = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Double-major session')}`

export function Booking() {
  const [chosen, setChosen] = useState<Session | null>(null)
  const embedRef = useRef<HTMLDivElement>(null)
  const anyBookable = SESSIONS.some(isBookable)

  const choose = (s: Session) => {
    track('booking_click')
    setChosen(s)
    requestAnimationFrame(() => embedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  return (
    <section className="coach-card coach-booking" id="sessions" aria-labelledby="coach-booking-title">
      <h2 id="coach-booking-title" className="coach-h2">
        Let’s figure it out together.
      </h2>
      <p>
        I’m currently pursuing degrees in both aerospace engineering and piano performance. I’ve experienced many of the
        challenges you’re considering, and I’d love to help you navigate them.
      </p>
      <p>If you found this assessment helpful, I also offer personalized one-on-one sessions for students and families.</p>

      <div className="coach-sessions">
        {SESSIONS.map((s) => (
          <div key={s.id} className={`coach-session${chosen?.id === s.id ? ' is-chosen' : ''}`}>
            <div className="coach-session-head">
              <h3>{s.name}</h3>
              <span className="coach-session-price">${s.price}</span>
            </div>
            <p className="coach-session-meta">{s.minutes} minutes · Introductory price</p>
            <p className="coach-session-summary">{s.summary}</p>
            {isBookable(s) && (
              <button type="button" className="btn btn-lg btn-gold coach-session-cta" onClick={() => choose(s)}>
                Book a {s.name.replace(' Session', '').toLowerCase()} session
              </button>
            )}
          </div>
        ))}
      </div>

      {anyBookable ? (
        <p className="coach-fine">Video call. Pay securely when you book. For students under 18, a parent or guardian should book.</p>
      ) : (
        <div className="coach-soon">
          <p>
            <strong>Booking opens soon.</strong> In the meantime, email me and I’ll set up a time with you.
          </p>
          <a className="btn btn-lg btn-gold" href={MAILTO} onClick={() => track('booking_click')}>
            Email me
          </a>
        </div>
      )}

      <div ref={embedRef} className="coach-embed-anchor">
        {chosen && isBookable(chosen) && (
          <Suspense fallback={<p className="coach-fine">Loading calendar…</p>}>
            <CalEmbed key={chosen.id} namespace={chosen.id} calLink={`${CAL_USERNAME}/${chosen.calEventSlug}`} />
          </Suspense>
        )}
      </div>
    </section>
  )
}
