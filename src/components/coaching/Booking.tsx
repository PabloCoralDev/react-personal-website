import { lazy, Suspense, useRef, useState } from 'react'
import { CAL_USERNAME, CONTACT_EMAIL, SESSIONS, isBookable, type Session } from '../../data/coaching'
import { track } from '../../utils/coachingTrack'

const CalEmbed = lazy(() => import('./CalEmbed'))

const MAILTO = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Double-major coaching session')}`

export function Booking() {
  const [selected, setSelected] = useState<Session>(SESSIONS[0])
  const [open, setOpen] = useState(false)
  const embedRef = useRef<HTMLDivElement>(null)
  const bookable = isBookable(selected)

  const select = (s: Session) => {
    setSelected(s)
    setOpen(false)
  }

  const book = () => {
    track('booking_click')
    setOpen(true)
    requestAnimationFrame(() => embedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  return (
    <section className="coach-booking" id="sessions" aria-labelledby="coach-booking-title">
      <h2 id="coach-booking-title" className="coach-h2">
        Let’s figure it out together
      </h2>
      <p className="coach-body">
        I’m nearing completion of degrees in Aerospace Engineering and Piano Performance at the University of Florida.
        I’ve experienced many of the challenges you’re considering, and I’d love to help you navigate them.
      </p>
      <p className="coach-body">If you found the assessment helpful, I offer one-on-one sessions for students and families.</p>

      <div className="coach-tiles" role="radiogroup" aria-label="Session length">
        {SESSIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={selected.id === s.id}
            className={`coach-tile${selected.id === s.id ? ' is-selected' : ''}`}
            onClick={() => select(s)}
          >
            <span className="coach-tile-name">{s.name.replace(' Session', '')}</span>
            <span className="coach-tile-price">${s.price}</span>
            <span className="coach-tile-meta">{s.minutes} min</span>
          </button>
        ))}
      </div>
      <p className="coach-tile-summary">{selected.summary}</p>

      {bookable ? (
        <button type="button" className="btn btn-lg btn-gold coach-cta" onClick={book}>
          Book {selected.name} · ${selected.price}
        </button>
      ) : (
        <>
          <a className="btn btn-lg btn-gold coach-cta" href={MAILTO} onClick={() => track('booking_click')}>
            Email me to book
          </a>
          <p className="coach-fine coach-center">Online booking opens soon.</p>
        </>
      )}
      {bookable && <p className="coach-fine coach-center">Video call · Pay when you book · Under 18? A parent or guardian books.</p>}

      <div ref={embedRef} className="coach-embed-anchor">
        {open && bookable && (
          <Suspense fallback={<p className="coach-fine">Loading calendar…</p>}>
            <CalEmbed key={selected.id} namespace={selected.id} calLink={`${CAL_USERNAME}/${selected.calEventSlug}`} />
          </Suspense>
        )}
      </div>
    </section>
  )
}
