import { useEffect, useMemo, useRef } from 'react'
import type { Answers } from '../../data/coaching'
import { buildResults, type ResultItem, type Score } from '../../utils/coachingResults'

interface ResultsProps {
  answers: Answers
  onRetake: () => void
}

function ScoreCard({ score }: { score: Score }) {
  const tone = score.total >= 8 ? 'high' : score.total >= 5 ? 'mid' : 'low'
  return (
    <section className={`coach-card coach-score coach-score-${tone}`} aria-label="Readiness score">
      <div className="coach-score-head">
        <p className="coach-score-num">
          {score.total}
          <span>/{score.max}</span>
        </p>
        <div>
          <p className="coach-score-label">{score.label}</p>
          <p className="coach-score-sub">Readiness, based on your answers</p>
        </div>
      </div>
      <ul className="coach-factors">
        {score.factors.map((f) => (
          <li key={f.name}>
            <div className="coach-factor-top">
              <span className="coach-factor-name">{f.name}</span>
              <span className="coach-factor-pts">
                {f.points}/{f.max}
              </span>
            </div>
            <div className="coach-factor-bar" aria-hidden="true">
              <span style={{ width: `${(f.points / f.max) * 100}%` }} />
            </div>
            <p className="coach-factor-note">{f.note}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ResultList({ title, items, tone, ordered }: { title: string; items: ResultItem[]; tone: string; ordered?: boolean }) {
  const List = ordered ? 'ol' : 'ul'
  return (
    <section className={`coach-card coach-result coach-result-${tone}`}>
      <h3>{title}</h3>
      <List>
        {items.map((item) => (
          <li key={item.id}>{item.text}</li>
        ))}
      </List>
    </section>
  )
}

export function Results({ answers, onRetake }: ResultsProps) {
  const results = useMemo(() => buildResults(answers), [answers])
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  return (
    <div className="coach-results">
      <div>
        <p className="coach-eyebrow">Your results</p>
        <h2 ref={headingRef} tabIndex={-1} className="coach-h1">
          {results.headline}
        </h2>
        <p className="coach-lead">Here’s what you should build on, act on, and what your best next steps are.</p>
      </div>

      <ScoreCard score={results.score} />

      <section className="coach-card coach-path">
        <h3>Your likely path</h3>
        <p>{results.path}</p>
      </section>

      <ResultList title="Build on" items={results.buildOn} tone="good" />
      <ResultList title="Act on" items={results.actOn} tone="watch" />
      <ResultList title="Your best next steps" items={results.nextSteps} tone="next" ordered />

      <p className="coach-fine">
        General, experience-based guidance, not official academic or financial advice. The score reflects your answers,
        not your ability. Confirm requirements and aid with each school.
      </p>
      <button type="button" className="btn btn-secondary coach-retake" onClick={onRetake}>
        Retake the assessment
      </button>
    </div>
  )
}
