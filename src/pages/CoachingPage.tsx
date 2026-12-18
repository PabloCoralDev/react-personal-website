import { useEffect, useRef, useState } from 'react'
import { EMPTY_ANSWERS, type Answers } from '../data/coaching'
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
            <img
              className="coach-photo"
              src="/pictures/coaching-pablo-piano.jpg"
              alt="Pablo playing a Steinway grand piano"
              width={1200}
              height={675}
              fetchPriority="high"
            />
            <p className="coach-cred">Aerospace Engineering &amp; Piano Performance · University of Florida</p>
            <h1 className="coach-h1">Are you ready for two majors?</h1>
            <p className="coach-lead">
              Pursuing two passions in college can be incredibly rewarding. But is it the right decision for you?
            </p>
            <p className="coach-lead">
              Take this free two-minute assessment to better understand what double majoring could look like for your
              specific situation.
            </p>
            <button type="button" className="btn btn-lg btn-gold coach-start" onClick={start}>
              Take the free assessment
            </button>
            <p className="coach-fine coach-center">Free · No sign-up required</p>
            <a className="coach-skip" href="#sessions">
              Already know you want a session?
            </a>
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
          </>
        )}
      </div>
    </div>
  )
}
