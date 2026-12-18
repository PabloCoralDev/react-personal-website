import { useEffect, useRef, useState, type FormEvent } from 'react'
import { QUESTIONS, type Answers, type ChoiceKey } from '../../data/coaching'

interface QuizProps {
  answers: Answers
  onChange: (answers: Answers) => void
  onFinish: () => void
  onExit: () => void
}

export function Quiz({ answers, onChange, onFinish, onExit }: QuizProps) {
  const [step, setStep] = useState(0)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const question = QUESTIONS[step]
  const total = QUESTIONS.length

  // Each new question takes focus so keyboard and screen-reader users land on it.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [step])

  const next = () => (step + 1 < total ? setStep(step + 1) : onFinish())
  const back = () => (step === 0 ? onExit() : setStep(step - 1))

  const choose = (key: ChoiceKey, value: string) => {
    onChange({ ...answers, [key]: value })
    next()
  }

  const submitSubjects = (e: FormEvent) => {
    e.preventDefault()
    next()
  }

  const hasSubjects = Boolean(answers.subjectA.trim() || answers.subjectB.trim())

  return (
    <div className="coach-quiz">
      <div className="coach-progress">
        <button type="button" className="coach-back" onClick={back}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back
        </button>
        <span className="coach-progress-count">
          {step + 1} of {total}
        </span>
      </div>
      <div
        className="coach-progress-bar"
        role="progressbar"
        aria-label="Quiz progress"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={step + 1}
      >
        <span style={{ width: `${((step + 1) / total) * 100}%` }} />
      </div>

      <div className="coach-question" key={step}>
        <h2 ref={headingRef} tabIndex={-1} className="coach-question-title" id={`coach-q-${step}`}>
          {question.title}
        </h2>
        {question.hint && <p className="coach-question-hint">{question.hint}</p>}

        {question.kind === 'choice' ? (
          <div className="coach-options" role="group" aria-labelledby={`coach-q-${step}`}>
            {question.options.map((opt) => {
              const selected = answers[question.key] === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  className={`coach-option${selected ? ' is-selected' : ''}`}
                  aria-pressed={selected}
                  onClick={() => choose(question.key, opt.value)}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
        ) : (
          <form className="coach-subjects" onSubmit={submitSubjects}>
            <label>
              <span>First subject</span>
              <input
                value={answers.subjectA}
                onChange={(e) => onChange({ ...answers, subjectA: e.target.value })}
                placeholder="e.g. Aerospace Engineering"
                maxLength={60}
                autoComplete="off"
              />
            </label>
            <label>
              <span>Second subject</span>
              <input
                value={answers.subjectB}
                onChange={(e) => onChange({ ...answers, subjectB: e.target.value })}
                placeholder="e.g. Piano Performance"
                maxLength={60}
                autoComplete="off"
              />
            </label>
            <button type="submit" className="btn btn-lg btn-primary coach-next">
              {hasSubjects ? 'Next' : 'Skip'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
