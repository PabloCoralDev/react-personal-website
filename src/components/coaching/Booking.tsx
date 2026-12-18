import { useState } from 'react'
import { CAL_USERNAME, SESSIONS, isBookable, type Session } from '../../data/coaching'
import { track } from '../../utils/coachingTrack'

const Check = () => (
  <svg viewBox="0 0 24 24" width="12" height="12" fill="none" aria-hidden="true">
    <path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export function Booking() {
  const [selected, setSelected] = useState<Session>(SESSIONS[0])
  const [opening, setOpening] = useState(false)
  const bookable = isBookable(selected)

  const book = async () => {
    track('booking_click')
    setOpening(true)
    try {
      // Cal.com's script loads only now, on the first tap.
      const { openCalModal } = await import('../../utils/calModal')
      await openCalModal(`${CAL_USERNAME}/${selected.calEventSlug}`, selected.id)
    } catch {
      // Script blocked or offline: fall back to Cal.com's own page.
      window.open(`https://cal.com/${CAL_USERNAME}/${selected.calEventSlug}`, '_blank', 'noopener')
    } finally {
      setOpening(false)
    }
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

      <div className="coach-plans" role="radiogroup" aria-label="Choose a session">
        {SESSIONS.map((s) => {
          const isSelected = selected.id === s.id
          return (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`coach-plan${isSelected ? ' is-selected' : ''}`}
              onClick={() => setSelected(s)}
            >
              <span className="coach-plan-radio" aria-hidden="true">
                {isSelected && <Check />}
              </span>
              <span className="coach-plan-name">{s.name.replace(' Session', '')}</span>
              <span className="coach-plan-price">${s.price}</span>
              <span className="coach-plan-time">{s.minutes} min</span>
            </button>
          )
        })}
      </div>

      <ul className="coach-includes" key={selected.id} aria-label={`${selected.name} includes`}>
        {selected.includes.map((item) => (
          <li key={item}>
            <Check />
            {item}
          </li>
        ))}
      </ul>

      {bookable ? (
        <>
          <button type="button" className="btn btn-lg btn-gold coach-cta" onClick={book} disabled={opening}>
            {opening ? 'Opening calendar…' : `Book ${selected.name.replace(' Session', '')} · $${selected.price}`}
          </button>
          <p className="coach-fine coach-center">Video call · Secure checkout · Under 18? A parent or guardian books.</p>
        </>
      ) : (
        <p className="coach-fine coach-center">Online booking opens soon.</p>
      )}
    </section>
  )
}
