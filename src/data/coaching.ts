// Content for /coaching: the double-major quiz, session offers, FAQ and booking config.

export type Stage = 'highschool' | 'college' | 'parent'
export type Reason = 'passion' | 'career' | 'exploration' | 'other'
export type Researched = 'yes' | 'somewhat' | 'no'
export type Workload = 'comfortable' | 'challenging' | 'overwhelming'
export type YesNoUnsure = 'yes' | 'no' | 'unsure'
export type Concern = 'cost' | 'time' | 'career' | 'school' | 'scheduling' | 'other'

export interface Answers {
  stage?: Stage
  subjectA: string
  subjectB: string
  reason?: Reason
  researched?: Researched
  workload?: Workload
  finances?: YesNoUnsure
  graduateLater?: YesNoUnsure
  concern?: Concern
}

export type ChoiceKey = Exclude<keyof Answers, 'subjectA' | 'subjectB'>

export const EMPTY_ANSWERS: Answers = { subjectA: '', subjectB: '' }

export type Question =
  | { kind: 'choice'; key: ChoiceKey; title: string; hint?: string; options: { value: string; label: string }[] }
  | { kind: 'subjects'; title: string; hint?: string }

export const QUESTIONS: Question[] = [
  {
    kind: 'choice',
    key: 'stage',
    title: 'Where are you in your academic journey?',
    options: [
      { value: 'highschool', label: 'High school' },
      { value: 'college', label: 'College' },
      { value: 'parent', label: 'Parent or guardian' },
    ],
  },
  {
    kind: 'subjects',
    title: 'What two subjects are you considering?',
    hint: 'Optional. This stays on your device.',
  },
  {
    kind: 'choice',
    key: 'reason',
    title: 'Why do you want to pursue both?',
    options: [
      { value: 'passion', label: 'Passion' },
      { value: 'career', label: 'Career' },
      { value: 'exploration', label: 'Exploration' },
      { value: 'other', label: 'Other' },
    ],
  },
  {
    kind: 'choice',
    key: 'researched',
    title: 'Have you researched degree requirements?',
    options: [
      { value: 'yes', label: 'Yes' },
      { value: 'somewhat', label: 'Somewhat' },
      { value: 'no', label: 'No' },
    ],
  },
  {
    kind: 'choice',
    key: 'workload',
    title: 'How manageable is your current workload?',
    options: [
      { value: 'comfortable', label: 'Comfortable' },
      { value: 'challenging', label: 'Challenging' },
      { value: 'overwhelming', label: 'Overwhelming' },
    ],
  },
  {
    kind: 'choice',
    key: 'finances',
    title: 'Are additional semesters financially feasible?',
    options: [
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No' },
      { value: 'unsure', label: 'Unsure' },
    ],
  },
  {
    kind: 'choice',
    key: 'graduateLater',
    title: 'Would you be willing to graduate later?',
    options: [
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No' },
      { value: 'unsure', label: 'Unsure' },
    ],
  },
  {
    kind: 'choice',
    key: 'concern',
    title: 'What is your biggest concern?',
    options: [
      { value: 'cost', label: 'Cost' },
      { value: 'time', label: 'Time' },
      { value: 'career', label: 'Career' },
      { value: 'school', label: 'Finding a school' },
      { value: 'scheduling', label: 'Scheduling' },
      { value: 'other', label: 'Other' },
    ],
  },
]

/* ---------- Sessions & booking ---------- */

export interface Session {
  id: 'clarity' | 'strategy'
  name: string
  minutes: number
  price: number
  summary: string
  /** Cal.com event slug, e.g. "clarity-session". Leave empty until the event exists. */
  calEventSlug: string
}

/**
 * Cal.com username (cal.com/<username>). While this or a session's calEventSlug is empty,
 * the page shows an honest "booking opens soon" state instead of a booking flow.
 */
export const CAL_USERNAME = ''

export const SESSIONS: Session[] = [
  {
    id: 'clarity',
    name: 'Clarity Session',
    minutes: 30,
    price: 35,
    summary: 'Focused Q&A, practical recommendations, and next steps.',
    calEventSlug: '',
  },
  {
    id: 'strategy',
    name: 'Strategy Session',
    minutes: 60,
    price: 65,
    summary: 'Degree options, priorities, workload, trade-offs and a personalized action plan. Parents can join.',
    calEventSlug: '',
  },
]

export const isBookable = (s: Session) => Boolean(CAL_USERNAME && s.calEventSlug)

export const CONTACT_EMAIL = 'pablo.coral03@icloud.com'

export const FAQ: { q: string; a: string }[] = [
  {
    q: 'Do I have to be a double major?',
    a: 'No. Sessions are for students considering multiple fields or balancing demanding commitments.',
  },
  {
    q: 'Can parents book?',
    a: 'Yes, independently or with their student. For students under 18, a parent or guardian should arrange the booking.',
  },
  {
    q: 'Will you tell me whether I should double major?',
    a: "We'll discuss the trade-offs honestly, including alternatives. The decision remains yours.",
  },
  {
    q: 'Are you an academic advisor?',
    a: 'No. This is independent, experience-based mentorship. Verify school-specific requirements and financial aid with official university staff.',
  },
]
