import { useEffect, useRef, useState } from 'react'
import { CONTACT_EMAIL, EMPTY_ANSWERS, GALLERY, type Answers } from '../data/coaching'
import { Carousel } from '../components/Carousel'
import { Quiz } from '../components/coaching/Quiz'
import { Results } from '../components/coaching/Results'
import { Booking } from '../components/coaching/Booking'
import { CoachingFaq } from '../components/coaching/CoachingFaq'
import { track } from '../utils/coachingTrack'

// /coaching: link-in-bio funnel. Free quiz first (answers never leave the browser), optional paid session after.

type Stage = 'intro' | 'quiz' | 'results'

export function CoachingPage() {
  const [stage, setStage] = useState<Stage>('intro')
  const [answers, setAnswers] = useState<Answers>(EMPTY_ANSWERS)
  const tracked = useRef(false)

  useEffect(() => {
    const previous = document.title
    document.title = 'Are you ready for two majors? · Pablo Coral'
    // StrictMode runs effects twice in dev; the ref keeps the view count at one per visit.
    if (!tracked.current) {
      tracked.current = true
      track('landing_view')
    }
    return () => {
      document.title = previous
    }
  }, [])

  const start = () => {
    track('quiz_start')
    setAnswers(EMPTY_ANSWERS)
    setStage('quiz')
  }

  const finish = () => {
    track('quiz_complete')
    setStage('results')
  }

  return (
    <div className="page coach-page">
      <div className="coach-wrap">
        {stage === 'intro' && (
          <div className="coach-intro">
            <Carousel
              items={GALLERY}
              getKey={(g) => g.image}
              slideClassName="coach-slide"
              label="Photos of Pablo's music and engineering work"
              centered
              edgeArrows
              renderItem={(g, i) => (
                <figure className="coach-figure">
                  <img src={g.image} alt={g.alt} loading={i === 0 ? 'eager' : 'lazy'} />
                  <figcaption>{g.caption}</figcaption>
                </figure>
              )}
            />
            <p className="coach-eyebrow">Aerospace Engineering &amp; Piano Performance · UF</p>
            <h1 className="coach-h1">Are you ready for two majors?</h1>
            <p className="coach-lead">
              Pursuing two passions in college can be incredibly rewarding. But is it the right decision for you? Take this
              two-minute assessment to see what double majoring could look like for your situation.
            </p>
            <button type="button" className="btn btn-lg btn-gold coach-cta" onClick={start}>
              Take the free assessment
            </button>
            <p className="coach-fine coach-center">Completely free, no sign-up needed!</p>
            <p className="coach-fine coach-center">
              Want to book a coaching session or have a question? <a href="#sessions">See below.</a>
            </p>
          </div>
        )}

        {stage === 'quiz' && (
          <Quiz answers={answers} onChange={setAnswers} onFinish={finish} onExit={() => setStage('intro')} />
        )}

        {stage === 'results' && <Results answers={answers} onRetake={start} />}

        {stage !== 'quiz' && (
          <>
            <Booking />
            <CoachingFaq />
            <p className="coach-fine coach-center">
              Other questions? <a href={`mailto:${CONTACT_EMAIL}`}>Email me</a>
            </p>
          </>
        )}
      </div>
    </div>
  )
}
