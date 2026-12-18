import { useRef, useState, type KeyboardEvent } from 'react'
import { CAL_USERNAME, SESSIONS, isBookable, type Session } from '../../data/coaching'
import { track } from '../../utils/coachingTrack'

const Check = ({ size = 12 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" aria-hidden="true">
    <path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const TRUST = ['Book with Cal.com', 'Secure payment through Stripe']

const shortName = (s: Session) => s.name.replace(' Session', '')

export function Booking() {
  const [selected, setSelected] = useState<Session>(SESSIONS[0])
  const [opening, setOpening] = useState(false)
  const radios = useRef<(HTMLButtonElement | null)[]>([])
  const bookable = isBookable(selected)

  // Radio-group keyboard pattern: arrows move the selection and focus.
  const onKeyDown = (e: KeyboardEvent, index: number) => {
    const delta = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0
    if (!delta) return
    e.preventDefault()
    const next = (index + delta + SESSIONS.length) % SESSIONS.length
    setSelected(SESSIONS[next])
    radios.current[next]?.focus()
  }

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
      <div className="coach-stack">
        <p className="coach-kicker">1:1 coaching</p>
        <h2 id="coach-booking-title" className="coach-h2">
          Let’s figure it out together
        </h2>
        <p className="coach-body">
          I’m nearing completion of degrees in Aerospace Engineering and Piano Performance at the University of Florida.{' '}
          <strong>I’ve experienced many of the challenges you’re considering</strong>, and I’d love to help you navigate
          them.
        </p>
      </div>

      <div className="coach-plans" role="radiogroup" aria-label="Choose a session">
        {SESSIONS.map((s, i) => {
          const isSelected = selected.id === s.id
          return (
            <div key={s.id} className={`coach-plan${isSelected ? ' is-selected' : ''}`}>
              <button
                ref={(el) => {
                  radios.current[i] = el
                }}
                type="button"
                role="radio"
                aria-checked={isSelected}
                tabIndex={isSelected ? 0 : -1}
                className="coach-plan-head"
                onClick={() => setSelected(s)}
                onKeyDown={(e) => onKeyDown(e, i)}
              >
                <span className="coach-plan-radio" aria-hidden="true">
                  {isSelected && <Check size={11} />}
                </span>
                <span className="coach-plan-name">{shortName(s)}</span>
                <span className="coach-plan-meta">
                  <span className="coach-plan-price">${s.price}</span>
                  <span className="coach-plan-time">{s.minutes} min</span>
                </span>
              </button>
              <div className="coach-plan-more" aria-hidden={!isSelected}>
                <ul>
                  {s.includes.map((item) => (
                    <li key={item}>
                      <Check />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )
        })}
      </div>

      {bookable ? (
        <div className="coach-stack">
          <button type="button" className="btn btn-lg btn-gold coach-cta" onClick={book} disabled={opening}>
            {opening ? 'Opening calendar…' : `Book ${shortName(selected)} · $${selected.price}`}
          </button>
          <ul className="coach-trust" aria-label="Booking details">
            {TRUST.map((t) => (
              <li key={t}>
                <Check />
                {t}
              </li>
            ))}
          </ul>
          <p className="coach-fine coach-center">Video call · Under 18? A parent or guardian books.</p>
        </div>
      ) : (
        <p className="coach-fine coach-center">Online booking opens soon.</p>
      )}
    </section>
  )
}
