import { useEffect, useMemo, useRef } from 'react'
import type { Answers } from '../../data/coaching'
import { buildResults, type ResultItem } from '../../utils/coachingResults'

interface ResultsProps {
  answers: Answers
  onRetake: () => void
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

  const subjects = [answers.subjectA.trim(), answers.subjectB.trim()].filter(Boolean)

  return (
    <div className="coach-results">
      <p className="coach-eyebrow">Your results</p>
      <h2 ref={headingRef} tabIndex={-1} className="coach-h1">
        {subjects.length === 2 ? `${subjects[0]} + ${subjects[1]}` : 'Here’s where you stand'}
      </h2>
      <p className="coach-lead">
        No score and no verdict, just what to build on, what to watch for, and what to do next.
      </p>

      <ResultList title="What you already have going for you" items={results.strengths} tone="good" />
      <ResultList title="Potential challenges to consider" items={results.challenges} tone="watch" />
      <ResultList title="Your next steps" items={results.nextSteps} tone="next" ordered />

      <p className="coach-fine">
        This is general, experience-based guidance, not official academic or financial advice. Confirm requirements and aid
        with your school.
      </p>
      <button type="button" className="btn btn-secondary coach-retake" onClick={onRetake}>
        Retake the assessment
      </button>
    </div>
  )
}
