import type { Answers, Concern } from '../data/coaching'

// Turns quiz answers into three lists of advice. Rules come from the coaching brief: no score, no verdict,
// no promises about admission, graduation, funding or careers. Items carry ids so overlapping rules dedupe.

export interface ResultItem {
  id: string
  text: string
}

export interface Results {
  strengths: ResultItem[]
  challenges: ResultItem[]
  nextSteps: ResultItem[]
}

const MAX_NEXT_STEPS = 7

/** Steps that answer a flagged challenge go ahead of general advice, so the cap only ever trims general advice. */
const CHALLENGE_STEPS = new Set(['get-plans', 'review-load', 'financial-aid', 'map-credits', 'reason-exploration'])

/** The step that answers each "biggest concern"; it is shown first. */
const CONCERN_STEPS: Record<Concern, ResultItem> = {
  cost: {
    id: 'concern-cost',
    text: 'Ask each school for an individualized cost estimate that includes any extra semesters, rather than relying on averages.',
  },
  time: {
    id: 'concern-time',
    text: 'Draft a sample weekly schedule with classes, practice or lab time, work and rest, and note any conflicts you can’t avoid.',
  },
  scheduling: {
    id: 'concern-scheduling',
    text: 'Draft a sample weekly schedule for a typical semester of both programs and mark the conflicts you can’t avoid, like ensembles, labs or required sequences.',
  },
  career: {
    id: 'concern-career',
    text: 'Talk with one or two people working in each field about how they got there and whether both degrees would actually help.',
  },
  school: {
    id: 'concern-school',
    text: 'Compare each school’s official program requirements side by side instead of assuming the two programs are compatible.',
  },
  other: {
    id: 'concern-other',
    text: 'Write your concern down as one specific question, then bring it to an advisor in each department.',
  },
}

export function buildResults(a: Answers): Results {
  const strengths: ResultItem[] = []
  const challenges: ResultItem[] = []
  const steps: ResultItem[] = []

  const both = a.subjectA.trim() && a.subjectB.trim() ? `${a.subjectA.trim()} and ${a.subjectB.trim()}` : 'both fields'

  // Always true for anyone who finished: they're weighing it before committing.
  strengths.push({
    id: 'reflecting',
    text: 'You’re weighing this before committing, which is the best time to find the trade-offs.',
  })

  /* Stage */
  if (a.stage === 'highschool') {
    strengths.push({ id: 'early', text: 'You’re starting early, so you can choose schools that actually support this combination.' })
    steps.push({
      id: 'hs-policies',
      text: 'Look up each school’s actual double-major and dual-degree policies. Check admission to both programs, prerequisites, credit overlap, and audition or portfolio requirements where relevant.',
    })
  } else if (a.stage === 'college') {
    steps.push({ id: 'college-audits', text: 'Run a degree audit for both programs and map prerequisites and the semesters each course is offered.' })
    steps.push({
      id: 'college-advisors',
      text: 'Ask advisors in both departments how adding the second program affects your graduation date and registration.',
    })
  } else if (a.stage === 'parent') {
    strengths.push({ id: 'support', text: 'Your student has someone helping them think it through, which makes a big difference.' })
    steps.push({
      id: 'parent-talk',
      text: 'Talk with your student about their own goals, your financial limits, and how they’re handling their current workload, then let them lead the planning.',
    })
  }

  /* Reason */
  if (a.reason === 'passion') {
    strengths.push({ id: 'motivation', text: `You care about ${both}, and that motivation carries you through the hard semesters.` })
    steps.push({
      id: 'reason-passion',
      text: `Write down why ${both} each matter to you, and what other paths, like a minor, electives or clubs, could keep those interests alive.`,
    })
  } else if (a.reason === 'career') {
    strengths.push({ id: 'direction', text: 'You have a career direction in mind, which makes it easier to judge what each degree is worth.' })
    steps.push({ id: 'reason-career', text: 'Compare the career paths each combination opens up, and the opportunity cost of the extra coursework.' })
  } else if (a.reason === 'exploration') {
    challenges.push({ id: 'exploration', text: 'If you’re mostly exploring, a full second major may be more commitment than you need right now.' })
    steps.push({
      id: 'reason-exploration',
      text: 'Consider a minor, electives or extracurriculars as a lighter way to explore before committing to a second major.',
    })
  } else if (a.reason === 'other') {
    steps.push({ id: 'reason-other', text: 'Put your reason for pursuing both into one sentence. It makes every other decision here easier.' })
  }

  /* Research */
  if (a.researched === 'yes') {
    strengths.push({ id: 'researched', text: 'You’ve already looked into degree requirements.' })
    steps.push({ id: 'verify-plan', text: 'Verify your plan with an advisor and check course sequencing and time conflicts semester by semester.' })
  } else if (a.researched === 'somewhat' || a.researched === 'no') {
    challenges.push({
      id: 'unresearched',
      text: 'You haven’t fully mapped the requirements yet, so the real workload and timeline are still unknown.',
    })
    steps.push({
      id: 'get-plans',
      text: 'Get the official degree plans for both programs, and ask both departments about their double-major policies and required credits.',
    })
  }

  /* Workload */
  if (a.workload === 'comfortable') {
    strengths.push({ id: 'capacity', text: 'Your current workload feels manageable, so you have some room to take on more.' })
    steps.push({ id: 'test-future', text: 'Test future semesters against your real commitments. Upper-level courses usually take more time than intro ones.' })
  } else if (a.workload === 'challenging' || a.workload === 'overwhelming') {
    challenges.push({
      id: 'workload',
      text:
        a.workload === 'overwhelming'
          ? 'Your workload already feels overwhelming, and a second program would add to it.'
          : 'Your workload is already challenging, and a second program would add to it.',
    })
    steps.push({
      id: 'review-load',
      text: 'Before adding anything, review what you’re carrying now, protect time for rest, and build a realistic weekly schedule.',
    })
  }

  /* Finances */
  if (a.finances === 'yes') {
    strengths.push({ id: 'finances', text: 'Extra semesters look financially possible, which gives you more flexibility.' })
  } else if (a.finances === 'no' || a.finances === 'unsure') {
    challenges.push({
      id: 'finances',
      text:
        a.finances === 'no'
          ? 'Extra semesters aren’t financially feasible, so the plan needs to fit a standard timeline.'
          : 'You’re not sure yet whether extra semesters are affordable.',
    })
    steps.push({
      id: 'financial-aid',
      text: 'Confirm tuition, the cost of extra semesters, scholarship and aid rules, and credit limits with the financial aid office. Don’t assume eligibility.',
    })
  }

  /* Timeline */
  if (a.graduateLater === 'yes') {
    strengths.push({ id: 'timeline', text: 'You’re open to graduating later, which takes a lot of pressure off the schedule.' })
  } else if (a.graduateLater === 'no') {
    challenges.push({ id: 'timeline', text: 'Finishing on time may require a very tight sequence of courses.' })
    steps.push({
      id: 'map-credits',
      text: 'Map your remaining credits and course sequencing. If the timeline doesn’t fit, consider a minor or another option.',
    })
  } else if (a.graduateLater === 'unsure') {
    steps.push({ id: 'compare-timelines', text: 'Compare scenarios side by side, like finishing on time with a minor versus an extra semester with both majors.' })
  }

  /* Biggest concern first, then challenge-driven steps, then general advice; deduped by id */
  const concernStep = a.concern ? CONCERN_STEPS[a.concern] : undefined
  const ordered = [...steps.filter((s) => CHALLENGE_STEPS.has(s.id)), ...steps.filter((s) => !CHALLENGE_STEPS.has(s.id))]
  const nextSteps = dedupe(concernStep ? [concernStep, ...ordered] : ordered).slice(0, MAX_NEXT_STEPS)

  if (challenges.length === 0) {
    challenges.push({
      id: 'none-flagged',
      text: 'Nothing major stood out, but double majors often get harder in later years, so plan for your toughest semesters, not your current ones.',
    })
  }

  return { strengths: dedupe(strengths), challenges: dedupe(challenges), nextSteps }
}

function dedupe(items: ResultItem[]): ResultItem[] {
  const seen = new Set<string>()
  return items.filter((item) => (seen.has(item.id) ? false : (seen.add(item.id), true)))
}
