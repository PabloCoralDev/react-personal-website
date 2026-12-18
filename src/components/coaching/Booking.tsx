import { lazy, Suspense, useRef, useState } from 'react'
import { CAL_USERNAME, SESSIONS, isBookable, type Session } from '../../data/coaching'
import { track } from '../../utils/coachingTrack'

const CalEmbed = lazy(() => import('./CalEmbed'))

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
      <p className="coach-kicker">1:1 coaching</p>
      <h2 id="coach-booking-title" className="coach-h2">
        Let’s figure it out together
      </h2>
      <p className="coach-body">
        I’m nearing completion of degrees in Aerospace Engineering and Piano Performance at the University of Florida.{' '}
        <strong>I’ve experienced many of the challenges you’re considering</strong>, and I’d love to help you navigate
        them.
      </p>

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
        <>
          <button type="button" className="btn btn-lg btn-gold coach-cta" onClick={book}>
            Book {selected.name} · ${selected.price}
          </button>
          <p className="coach-fine">Video call · Pay when you book · Under 18? A parent or guardian books.</p>
        </>
      ) : (
        <p className="coach-fine">Online booking opens soon.</p>
      )}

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
