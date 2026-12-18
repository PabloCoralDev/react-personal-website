import { useEffect, useRef, useState } from 'react'
import { questionsFor, type AnswerKey, type Answers } from '../../data/coaching'

interface QuizProps {
  answers: Answers
  onChange: (answers: Answers) => void
  onFinish: () => void
  onExit: () => void
}

export function Quiz({ answers, onChange, onFinish, onExit }: QuizProps) {
  const [step, setStep] = useState(0)
  const headingRef = useRef<HTMLHeadingElement>(null)
  // Some questions only apply to parents, high schoolers or college students, so the list follows the answers.
  const questions = questionsFor(answers)
  const question = questions[Math.min(step, questions.length - 1)]
  // Before the first answer, the audition / which-program question (every path gets exactly one) isn't in the list yet.
  const total = answers.stage ? questions.length : questions.length + 1
  const title = answers.stage === 'parent' && question.parentTitle ? question.parentTitle : question.title

  // Each new question takes focus so keyboard and screen-reader users land on it.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [step])

  const choose = (key: AnswerKey, value: string) => {
    const next = { ...answers, [key]: value }
    onChange(next)
    if (step + 1 < questionsFor(next).length) setStep(step + 1)
    else onFinish()
  }

  const back = () => (step === 0 ? onExit() : setStep(step - 1))

  return (
    <div className="coach-quiz">
      <div className="coach-progress">
        <button type="button" className="coach-back" onClick={back}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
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

      <div className="coach-question" key={question.key}>
        <h2 ref={headingRef} tabIndex={-1} className="coach-question-title" id={`coach-q-${question.key}`}>
          {title}
        </h2>
        {question.hint && <p className="coach-question-hint">{question.hint}</p>}

        <div className="coach-options" role="group" aria-labelledby={`coach-q-${question.key}`}>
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
      </div>
    </div>
  )
}
