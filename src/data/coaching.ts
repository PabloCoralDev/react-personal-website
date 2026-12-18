// Content for /coaching: the double-major quiz, session offers, FAQ and booking config.
// The quiz is written for music double majors (the Instagram audience): every answer is a tap, no free text.

export type Stage = 'hs-early' | 'hs-senior' | 'college' | 'parent'
export type StudentStage = 'hs-early' | 'hs-senior' | 'college'
export type MusicPath = 'performance' | 'composition' | 'education' | 'tech' | 'unsure'
export type OtherField = 'engineering' | 'cs' | 'premed' | 'science' | 'business' | 'humanities' | 'other'
export type MusicRole = 'career' | 'equal' | 'passion' | 'unsure'
export type Admission = 'not-started' | 'repertoire' | 'scheduled' | 'admitted'
export type StartingPoint = 'in-music' | 'in-other' | 'in-both' | 'in-neither'
export type Practice = 'under1' | '1to2' | '2to3' | '3plus'
export type FifthYear = 'yes' | 'maybe' | 'no'
export type Concern = 'admission' | 'schedule' | 'cost' | 'burnout' | 'career' | 'school'

export interface Answers {
  stage?: Stage
  studentStage?: StudentStage
  musicPath?: MusicPath
  otherField?: OtherField
  musicRole?: MusicRole
  admission?: Admission
  startingPoint?: StartingPoint
  practice?: Practice
  fifthYear?: FifthYear
  concern?: Concern
}

export type AnswerKey = keyof Answers

export const EMPTY_ANSWERS: Answers = {}

/** Where the student actually is, whether a student or a parent is taking the quiz. */
export const studentStageOf = (a: Answers): StudentStage | undefined =>
  a.stage === 'parent' ? a.studentStage : a.stage

const inHighSchool = (a: Answers) => {
  const s = studentStageOf(a)
  return s === 'hs-early' || s === 'hs-senior'
}

export interface Question {
  key: AnswerKey
  title: string
  /** Parent-facing wording, when it differs. */
  parentTitle?: string
  hint?: string
  options: { value: string; label: string }[]
  showIf?: (a: Answers) => boolean
}

export const QUESTIONS: Question[] = [
  {
    key: 'stage',
    title: 'Where are you right now?',
    options: [
      { value: 'hs-early', label: 'High school, junior or younger' },
      { value: 'hs-senior', label: 'High school senior' },
      { value: 'college', label: 'In college' },
      { value: 'parent', label: 'I’m a parent or guardian' },
    ],
  },
  {
    key: 'studentStage',
    title: 'Where is your student right now?',
    showIf: (a) => a.stage === 'parent',
    options: [
      { value: 'hs-early', label: 'High school, junior or younger' },
      { value: 'hs-senior', label: 'High school senior' },
      { value: 'college', label: 'In college' },
    ],
  },
  {
    key: 'musicPath',
    title: 'Which music degree are you looking at?',
    parentTitle: 'Which music degree is your student looking at?',
    options: [
      { value: 'performance', label: 'Performance (instrument or voice)' },
      { value: 'composition', label: 'Composition' },
      { value: 'education', label: 'Music education' },
      { value: 'tech', label: 'Music technology or production' },
      { value: 'unsure', label: 'Not sure yet' },
    ],
  },
  {
    key: 'otherField',
    title: 'And the other major?',
    options: [
      { value: 'engineering', label: 'Engineering' },
      { value: 'cs', label: 'Computer science' },
      { value: 'premed', label: 'Pre-med or biology' },
      { value: 'science', label: 'Math, physics or chemistry' },
      { value: 'business', label: 'Business or economics' },
      { value: 'humanities', label: 'Humanities or social sciences' },
      { value: 'other', label: 'Something else' },
    ],
  },
  {
    key: 'musicRole',
    title: 'What do you want music to be for you?',
    parentTitle: 'What does your student want music to be for them?',
    options: [
      { value: 'career', label: 'My main career' },
      { value: 'equal', label: 'Equal to my other field' },
      { value: 'passion', label: 'A serious part of my life, not my job' },
      { value: 'unsure', label: 'Honestly not sure yet' },
    ],
  },
  {
    key: 'admission',
    title: 'Where are you with music auditions?',
    parentTitle: 'Where is your student with music auditions?',
    showIf: inHighSchool,
    options: [
      { value: 'not-started', label: 'Haven’t started' },
      { value: 'repertoire', label: 'Picking or learning repertoire' },
      { value: 'scheduled', label: 'Prescreens or auditions scheduled' },
      { value: 'admitted', label: 'Already admitted to a music program' },
    ],
  },
  {
    key: 'startingPoint',
    title: 'Which side are you starting from?',
    parentTitle: 'Which side is your student starting from?',
    showIf: (a) => studentStageOf(a) === 'college',
    options: [
      { value: 'in-music', label: 'In music, want to add the other major' },
      { value: 'in-other', label: 'In the other major, want to add music' },
      { value: 'in-both', label: 'Already in both' },
      { value: 'in-neither', label: 'Not officially in either yet' },
    ],
  },
  {
    key: 'practice',
    title: 'On a typical day, how long do you practice?',
    parentTitle: 'On a typical day, how long does your student practice?',
    options: [
      { value: 'under1', label: 'Under an hour' },
      { value: '1to2', label: '1–2 hours' },
      { value: '2to3', label: '2–3 hours' },
      { value: '3plus', label: '3+ hours' },
    ],
  },
  {
    key: 'fifthYear',
    title: 'Could a fifth year work, financially and personally?',
    options: [
      { value: 'yes', label: 'Yes' },
      { value: 'maybe', label: 'Maybe, if it’s worth it' },
      { value: 'no', label: 'No, it has to be four years' },
    ],
  },
  {
    key: 'concern',
    title: 'What worries you most?',
    options: [
      { value: 'admission', label: 'Getting into both programs' },
      { value: 'schedule', label: 'Fitting it all into a schedule' },
      { value: 'cost', label: 'Cost' },
      { value: 'burnout', label: 'Burning out' },
      { value: 'career', label: 'Career after graduation' },
      { value: 'school', label: 'Picking the right school' },
    ],
  },
]

/** The questions that apply to these answers, in order. */
export const questionsFor = (a: Answers) => QUESTIONS.filter((q) => !q.showIf || q.showIf(a))

/** Short labels for the results headline. */
export const MUSIC_LABEL: Record<MusicPath, string> = {
  performance: 'Music Performance',
  composition: 'Composition',
  education: 'Music Education',
  tech: 'Music Tech',
  unsure: 'Music',
}

export const OTHER_LABEL: Record<OtherField, string> = {
  engineering: 'Engineering',
  cs: 'Computer Science',
  premed: 'Pre-med',
  science: 'Math & Science',
  business: 'Business',
  humanities: 'Humanities',
  other: 'a second major',
}

/* ---------- Sessions & booking ---------- */

export interface Session {
  id: 'clarity' | 'strategy'
  name: string
  minutes: number
  price: number
  summary: string
  /** Three short points shown on the selected session. */
  includes: string[]
  /** Cal.com event slug, e.g. "clarity-session". Leave empty until the event exists. */
  calEventSlug: string
}

/**
 * Cal.com username (cal.com/<username>). While this or a session's calEventSlug is empty,
 * the page shows an honest "booking opens soon" state instead of a booking flow.
 */
export const CAL_USERNAME = 'thepablo.coral'

export const SESSIONS: Session[] = [
  {
    id: 'clarity',
    name: 'Clarity Session',
    minutes: 30,
    price: 35,
    summary: 'Focused Q&A, practical recommendations, and next steps.',
    includes: ['Focused Q&A on your situation', 'Practical recommendations', 'Clear next steps'],
    calEventSlug: 'clarity-session',
  },
  {
    id: 'strategy',
    name: 'Strategy Session',
    minutes: 60,
    price: 65,
    summary: 'Degree options, priorities, workload, trade-offs and a personalized action plan. Parents can join.',
    includes: ['Degree options and trade-offs', 'A personalized action plan', 'Parents welcome to join'],
    calEventSlug: 'strategy-session',
  },
]

export const isBookable = (s: Session) => Boolean(CAL_USERNAME && s.calEventSlug)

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

/** Intro carousel: one music shot, then professional engineering work. Images are 900px copies in /pictures/coaching. */
export const GALLERY: { image: string; caption: string; alt: string }[] = [
  { image: '/pictures/coaching/steinway.jpg', caption: 'Pablo Coral @ Steinway Hall, Miami', alt: 'Pablo playing a Steinway grand piano' },
  { image: '/pictures/coaching/piper.jpg', caption: 'Engineering intern, Piper Aircraft', alt: 'Piper aircraft on the flight line' },
  { image: '/pictures/coaching/uf-lab.jpg', caption: 'TA, Design & Manufacturing Lab, UF', alt: 'Students in the UF Design and Manufacturing Lab' },
  { image: '/pictures/coaching/truss.jpg', caption: 'Automated truss analysis in Abaqus', alt: 'Abaqus stress plot of a truss' },
  { image: '/pictures/coaching/heat-equalizer.jpg', caption: 'Heat-transfer device, SolidWorks', alt: 'CAD render of a finned heat-transfer disk' },
  { image: '/pictures/coaching/pen.jpg', caption: 'Hand-machined pen on a manual lathe', alt: 'Machined steel pen parts on a drawing' },
]
