import {
  MUSIC_LABEL,
  OTHER_LABEL,
  studentStageOf,
  type Answers,
  type Concern,
  type OtherField,
} from '../data/coaching'

// Turns quiz answers into a transparent readiness score, a likely degree path and three lists.
// The score is five visible factors (0-2 each), so people see exactly why they got it. Never promise admission,
// graduation, funding or careers; phrase school-specific facts as "usually" / "at many schools".
// Items carry ids so overlapping rules dedupe.

export interface ResultItem {
  id: string
  text: string
}

export interface ScoreFactor {
  name: string
  points: number
  max: number
  note: string
}

export interface Score {
  total: number
  max: number
  label: string
  factors: ScoreFactor[]
}

export interface Results {
  headline: string
  score: Score
  path: string
  buildOn: ResultItem[]
  actOn: ResultItem[]
  nextSteps: ResultItem[]
}

const MAX_NEXT_STEPS = 4

/** Where the two fields meet, for the career-concern step. */
const CROSSOVER: Record<OtherField, string> = {
  engineering: 'acoustics or audio engineering',
  cs: 'audio software or music technology',
  premed: 'performing-arts medicine or music therapy',
  science: 'acoustics or music cognition research',
  business: 'arts management or the music industry',
  humanities: 'arts administration, musicology or music journalism',
  other: 'the overlap of your two fields',
}

function concernStep(concern: Concern, other: OtherField | undefined): ResultItem {
  switch (concern) {
    case 'admission':
      return {
        id: 'concern-admission',
        text: 'List your target schools and note three things for each: is there a separate music application, when is the prescreen due, and does the other program admit you directly or later?',
      }
    case 'schedule':
      return {
        id: 'concern-schedule',
        text: 'Lay out one real semester using the school’s actual course times: lessons, ensembles, classes, labs and practice blocks. Conflicts show up fast.',
      }
    case 'cost':
      return {
        id: 'concern-cost',
        text: 'Ask each financial aid office whether scholarships extend to a fifth year, and whether music scholarships require you to stay in the major or an ensemble.',
      }
    case 'burnout':
      return {
        id: 'concern-burnout',
        text: 'Decide now what you’d drop first in an overloaded semester, and protect sleep and one evening a week that isn’t music or class.',
      }
    case 'career':
      return {
        id: 'concern-career',
        text: `Talk to two people working in ${CROSSOVER[other ?? 'other']} about which degrees actually mattered for them.`,
      }
    case 'school':
      return {
        id: 'concern-school',
        text: 'Ask each school how many students are doing your exact combination right now, and whether you can talk to one. A track record makes everything easier.',
      }
  }
}

const STEM: OtherField[] = ['engineering', 'cs', 'premed', 'science', 'business']

function likelyPath(a: Answers): string {
  if (a.otherField === 'premed') {
    return 'Pre-med usually isn’t a major. It’s a set of prerequisite courses plus the MCAT, so you may be able to major in music and finish pre-med requirements alongside it, with no second major at all.'
  }
  if (a.musicRole === 'passion') {
    return 'Your strongest options are often a BA in music as a second major, or a music minor. Both keep lessons and ensembles in your life for a fraction of the credits of a Bachelor of Music.'
  }
  if (a.musicPath === 'unsure') {
    return 'Start with one choice: a Bachelor of Music (conservatory-style, most of your courses in music) or a BA in music (lighter and easier to combine). That decides how everything else fits.'
  }
  if (a.musicPath === 'tech') {
    return 'Music technology programs vary a lot: some are a BS, some a BM, some a BA. Which one it is decides whether this is a double major or a dual degree, so check that first.'
  }
  if (a.otherField === 'humanities') {
    return 'A BA in music plus a humanities major is often a true double major within one degree, the most flexible version. A Bachelor of Music plus a humanities major is usually a dual degree.'
  }
  if (a.otherField && STEM.includes(a.otherField)) {
    return 'A Bachelor of Music with a STEM or business degree is usually a dual degree (two separate degrees), not a double major. You meet the full requirements of both, which at many schools takes about five years.'
  }
  return 'Pairing a Bachelor of Music with another degree is usually a dual degree rather than a double major. Ask each school which structure they use for your combination.'
}

const HARD_COMBO: OtherField[] = ['engineering', 'science', 'business', 'cs']

export function scoreAnswers(a: Answers): Score {
  const stage = studentStageOf(a)
  const performanceTrack = a.musicPath === 'performance' || a.musicRole === 'career'
  const professionalMusic = a.musicPath === 'performance' || a.musicPath === 'composition' || a.musicPath === 'education'

  const goal: ScoreFactor = { name: 'Goal clarity', max: 2, ...pick(a.musicRole, {
    career: [2, 'Music comes first, so trade-offs are clear'],
    passion: [2, 'Clear that music is a passion, not the job'],
    equal: [1, 'Both equal, the hardest balance to hold'],
    unsure: [0.5, 'Still figuring out what music should be'],
  }) }

  const practice: ScoreFactor = { name: 'Practice habit', max: 2, ...pick(a.practice, {
    '3plus': [2, '3+ hours a day already'],
    '2to3': [1.5, '2–3 hours a day'],
    '1to2': performanceTrack ? [1, '1–2 hours a day, below most performance programs'] : [1.5, '1–2 hours a day'],
    under1: performanceTrack ? [0, 'Under an hour a day, well below performance expectations'] : [1, 'Under an hour a day'],
  }) }

  const admission: ScoreFactor =
    stage === 'college'
      ? { name: 'Program access', max: 2, ...pick(a.startingPoint, {
          'in-both': [2, 'Already in both programs'],
          'in-music': [1.5, 'Already in music, often the harder door'],
          'in-other': [1, 'Still needs a music audition'],
          'in-neither': [0.5, 'Two admissions still ahead'],
        }) }
      : { name: 'Audition progress', max: 2, ...pick(a.admission, {
          admitted: [2, 'Already admitted to a music program'],
          scheduled: [1.5, 'Auditions on the calendar'],
          repertoire: [1, 'Repertoire in progress'],
          'not-started': stage === 'hs-early' ? [1, 'Not started, but there’s time'] : [0, 'Not started, with deadlines close'],
        }) }

  const hardCombo = professionalMusic && !!a.otherField && HARD_COMBO.includes(a.otherField)
  const time: ScoreFactor = { name: 'Time & money', max: 2, ...pick(a.fifthYear, {
    yes: [2, 'Open to a fifth year'],
    maybe: [1, 'A fifth year is uncertain'],
    no: hardCombo ? [0, 'Four years only, with a very full combination'] : [1, 'Four years only'],
  }) }

  const fitBase = pick(a.otherField, {
    humanities: [2, 'Flexible pairing with music'],
    premed: [1.5, 'Pre-med is prerequisites, not a full major'],
    cs: [1.5, 'Demanding, but schedules are workable'],
    other: [1, 'Depends heavily on the field'],
    business: [1, 'Often a separate admission'],
    science: [1, 'Labs collide with rehearsals'],
    engineering: [0.5, 'Long prerequisite chains, very full schedule'],
  })
  const fit: ScoreFactor = {
    name: 'Combination fit',
    max: 2,
    points: a.musicPath === 'education' ? Math.max(0, fitBase.points - 0.5) : fitBase.points,
    note: a.musicPath === 'education' ? `${fitBase.note}, plus a student-teaching semester` : fitBase.note,
  }

  const factors = [goal, practice, admission, time, fit]
  const total = factors.reduce((sum, f) => sum + f.points, 0)
  const label = total >= 8 ? 'Well positioned' : total >= 5 ? 'Doable with a plan' : 'Real gaps to close first'
  return { total, max: 10, label, factors }
}

function pick<K extends string>(value: K | undefined, table: Record<K, [number, string]>): { points: number; note: string } {
  if (!value) return { points: 0, note: 'Not answered' }
  const [points, note] = table[value]
  return { points, note }
}

export function buildResults(a: Answers): Results {
  const buildOn: ResultItem[] = []
  const actOn: ResultItem[] = []
  const steps: ResultItem[] = []
  const urgent: ResultItem[] = []

  const stage = studentStageOf(a)
  const inHs = stage === 'hs-early' || stage === 'hs-senior'
  const isPerformance = a.musicPath === 'performance'
  const professionalMusic = a.musicPath === 'performance' || a.musicPath === 'composition' || a.musicPath === 'education'

  /* Who and when */
  if (a.stage === 'parent') {
    buildOn.push({ id: 'parent', text: 'Your student has someone helping them think this through, which makes a real difference.' })
    steps.push({ id: 'parent-lead', text: 'Let your student lead the conversations with schools, while you focus on cost and logistics.' })
  }
  if (stage === 'hs-early') {
    buildOn.push({ id: 'time', text: 'You have time. Most music applications and auditions don’t happen until senior year.' })
  }

  /* Music role */
  if (a.musicRole === 'career') {
    buildOn.push({ id: 'role-career', text: 'Music is clearly the priority, which makes trade-offs easier: lessons, practice and auditions come first.' })
  } else if (a.musicRole === 'passion') {
    buildOn.push({ id: 'role-passion', text: 'You’re honest that music is a passion rather than a job, which opens up lighter options that still keep you playing.' })
    steps.push({ id: 'minor', text: 'Compare a music minor with non-major lessons and ensembles. At many schools these are open to non-majors.' })
  } else if (a.musicRole === 'equal') {
    actOn.push({ id: 'role-equal', text: 'Treating both as equal is the hardest version of this. Something will give in your busiest semesters, so decide in advance what.' })
  } else if (a.musicRole === 'unsure') {
    actOn.push({ id: 'role-unsure', text: 'Not knowing what music should be for you yet is normal, but it decides which degree type fits.' })
    steps.push({ id: 'try-first', text: 'Take lessons and play in an ensemble for a semester before committing to a music degree.' })
  }

  /* Music path */
  if (isPerformance) {
    actOn.push({ id: 'perf-load', text: 'Performance degrees come with weekly lessons, ensembles every semester, juries and recitals, and none of that shrinks for a second major.' })
  } else if (a.musicPath === 'education') {
    actOn.push({ id: 'student-teaching', text: 'Music education usually ends with a full-time student-teaching semester, which leaves little room for the other major’s final courses.' })
    steps.push({ id: 'ask-student-teaching', text: 'Ask when student teaching happens and whether the other major can finish around it.' })
  }

  /* Other field */
  if (a.otherField === 'engineering') {
    actOn.push({ id: 'eng-chains', text: 'Engineering runs on long prerequisite chains, and some courses are offered only once a year. Slipping one semester can cost a full year.' })
    steps.push({ id: 'eng-flowchart', text: 'Print the engineering flowchart and mark which courses are fall-only or spring-only.' })
  } else if (a.otherField === 'science') {
    actOn.push({ id: 'labs', text: 'Lab sections often run in long afternoon blocks, which is exactly when many ensembles rehearse.' })
  } else if (a.otherField === 'premed') {
    actOn.push({ id: 'premed-load', text: 'Pre-med science courses come with labs and GPA pressure, right when a music degree expects daily practice and ensembles.' })
    steps.push({ id: 'prehealth', text: 'Ask a pre-health advisor whether you need a second major at all, or just the prerequisite courses.' })
  } else if (a.otherField === 'business') {
    actOn.push({ id: 'biz-admit', text: 'Many business schools have their own admission and limited room for courses outside the major.' })
  } else if (a.otherField === 'humanities') {
    buildOn.push({ id: 'humanities', text: 'Humanities and social sciences tend to be among the more flexible pairings with music: fewer labs and more schedule options.' })
  }

  /* Admission (high school) */
  if (inHs && a.admission) {
    if (a.admission === 'not-started') {
      if (stage === 'hs-senior') {
        actOn.push({ id: 'deadlines', text: 'Music admission is a separate audition at most schools, and prescreens are often due in the fall of senior year. Those deadlines are close.' })
        urgent.push({ id: 'audition-reqs', text: 'Pull each school’s audition and prescreen requirements this week, and pick repertoire you can record soon.' })
      } else {
        steps.push({ id: 'audition-reqs', text: 'Look up each school’s audition requirements now. Many list repertoire a year ahead.' })
      }
    } else if (a.admission === 'repertoire') {
      buildOn.push({ id: 'repertoire', text: 'You’re already preparing audition repertoire.' })
      steps.push({ id: 'record-early', text: 'Record prescreen videos early. Good recordings take more takes than you’d think.' })
    } else if (a.admission === 'scheduled') {
      buildOn.push({ id: 'scheduled', text: 'Your auditions are already on the calendar.' })
      steps.push({ id: 'both-admits', text: 'Ask each school whether you can be admitted to both programs now, or have to apply internally later.' })
    } else if (a.admission === 'admitted') {
      buildOn.push({ id: 'admitted', text: 'You’re already admitted to a music program, which is often the harder door.' })
      steps.push({ id: 'confirm-combo', text: 'Before committing, ask the music school in writing whether they allow your combination and how many students do it.' })
    }
  }

  /* Starting point (college) */
  if (stage === 'college' && a.startingPoint) {
    if (a.startingPoint === 'in-music') {
      buildOn.push({ id: 'in-music', text: 'You’re already in the music school, which is often the harder door to get through.' })
      steps.push({ id: 'scholarship-load', text: 'Ask whether your music scholarship requires a full music load, and whether adding a major changes it.' })
    } else if (a.startingPoint === 'in-other') {
      actOn.push({ id: 'late-music', text: 'Joining music usually takes an audition, and the theory sequence often only starts in the fall, so a late start can add semesters.' })
      urgent.push({ id: 'internal-audition', text: 'Ask the school of music when the next internal audition is and when the theory sequence starts.' })
    } else if (a.startingPoint === 'in-both') {
      buildOn.push({ id: 'in-both', text: 'You’re already in both programs, so from here the hard part is sequencing, not admission.' })
      steps.push({ id: 'final-year', text: 'Map every remaining semester, especially the last year, when a degree recital and a capstone can collide.' })
    } else if (a.startingPoint === 'in-neither') {
      actOn.push({ id: 'two-admits', text: 'You aren’t in either program yet, so there are two admission hurdles to plan for.' })
      urgent.push({ id: 'harder-first', text: 'Find out which program is harder to get into and apply to that one first.' })
    }
  }

  /* Practice */
  if (a.practice === '2to3' || a.practice === '3plus') {
    buildOn.push({
      id: 'practice',
      text: `You already practice ${a.practice === '3plus' ? '3+' : '2–3'} hours a day. The challenge is keeping that up once the second major’s workload hits.`,
    })
    steps.push({ id: 'block-practice', text: 'Put practice on your sample schedule as fixed blocks, like a class, not whatever time is left over.' })
  } else if (a.practice === 'under1' && (isPerformance || a.musicRole === 'career')) {
    actOn.push({ id: 'practice-gap', text: 'Performance programs typically expect a few hours of practice a day, well above where you are now.' })
    steps.push({ id: 'build-practice', text: 'Build a consistent daily practice routine before auditions or the double load start.' })
  }

  /* Fifth year */
  if (a.fifthYear === 'yes') {
    buildOn.push({ id: 'fifth-yes', text: 'Being open to a fifth year makes a dual degree realistic instead of a squeeze.' })
  } else if (a.fifthYear === 'maybe') {
    actOn.push({ id: 'fifth-maybe', text: 'A fifth year means another year of tuition, and some scholarships stop after eight semesters.' })
    steps.push({ id: 'fifth-cost', text: 'Get the cost of a fifth year in writing from each school before deciding.' })
  } else if (a.fifthYear === 'no') {
    if (professionalMusic && a.otherField && STEM.includes(a.otherField) && a.otherField !== 'premed') {
      actOn.push({ id: 'four-years', text: 'Finishing a Bachelor of Music and a STEM or business degree in four years is very hard at most schools.' })
    }
    steps.push({ id: 'four-year-options', text: 'Compare the four-year options: a BA in music, a music minor, or schools where students regularly finish your combination in four years.' })
  }

  /* Fallbacks so no section is ever empty */
  buildOn.push({ id: 'reflecting', text: 'You’re looking at the real trade-offs before committing, which is the best time to do it.' })
  if (actOn.length === 0) {
    actOn.push({ id: 'later-years', text: 'Nothing big stood out, but double majors usually get harder in the later years. Plan for your toughest semester, not your current one.' })
  }

  /* Biggest concern first, then time-sensitive steps, then the rest; deduped by id */
  const first = a.concern ? [concernStep(a.concern, a.otherField)] : []
  const nextSteps = dedupe([...first, ...urgent, ...steps]).slice(0, MAX_NEXT_STEPS)
  if (nextSteps.length < 3) {
    nextSteps.push({ id: 'ask-advisors', text: 'Ask an advisor in each department how the two programs fit together at that school.' })
  }

  const music = a.musicPath ? MUSIC_LABEL[a.musicPath] : 'Music'
  const other = a.otherField ? OTHER_LABEL[a.otherField] : 'a second major'

  return {
    headline: `${music} + ${other}`,
    score: scoreAnswers(a),
    path: likelyPath(a),
    buildOn: dedupe(buildOn).slice(0, 3),
    actOn: dedupe(actOn).slice(0, 3),
    nextSteps: dedupe(nextSteps),
  }
}

function dedupe(items: ResultItem[]): ResultItem[] {
  const seen = new Set<string>()
  return items.filter((item) => (seen.has(item.id) ? false : (seen.add(item.id), true)))
}
