// All website copy and prices live here, so the team can change them without touching page code.

export type CountryCode = 'us' | 'uk'

export const BRAND = {
  name: 'Apna Counsellor Global', // working name - swap for the final global brand
  company: '[Company name] Ltd',
  supportEmail: 'hello@example.com', // TODO: real support address
  address: '[Registered address]', // TODO: registered office of the UK Ltd
}

/** Public site URL, used for canonical links, hreflang, the sitemap and auth redirects. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

export interface Plan {
  id: string
  name: string
  price: string
  market: string
  desc: string
  featured?: boolean
}

export interface TimelineItem { when: string; title: string; note: string }
export interface Tool { name: string; desc: string }
export interface Extra { name: string; desc: string }
export interface EssayItem { name: string; detail: string }

export interface CountryContent {
  code: CountryCode
  hreflang: 'en-US' | 'en-GB'
  seo: { title: string; description: string }
  label: string
  longLabel: string
  systemName: string
  eyebrow: string
  heroSub: string
  previewSteps: { title: string; when: string }[]
  plans: Plan[]
  seasonal: { title: string; text: string }
  tools: Tool[]
  sessionTimes: string
  partnerExample: string
  // Onboarding
  startYearQuestion: string
  startYears: string[]
  needs: string[]
  timeZone: string // IANA zone of the counsellors' working hours (demo slots are made in this zone)
  timeZoneLabel: string
  slots: string[] // demo-mode call times (24h, in timeZone), used when Cal.com is not connected
  prep: string[]
  counsellorLine: string
  // Dashboard
  timeline: TimelineItem[]
  tasks: string[]
  essaysTitle: string
  essays: EssayItem[]
  suggestedPlanId: string
  bringItem: string
  extras: Extra[]
}

export const CONTENT: Record<CountryCode, CountryContent> = {
  us: {
    code: 'us',
    hreflang: 'en-US',
    seo: {
      title: 'Affordable college admissions counseling for US students',
      description:
        'One-to-one help with your college list, Common App essays and deadlines from counselors who studied in the US. Published prices from $79. Free 20-minute plan call.',
    },
    label: 'USA',
    longLabel: 'the USA',
    systemName: 'US admissions and the Common App',
    eyebrow: 'For students applying to US colleges',
    heroSub:
      'One-to-one help with your college list, Common App essays and deadlines, from counsellors who studied in the US. Full application support from $1,200, not $6,500.',
    previewSteps: [
      { title: 'Free plan call', when: '20 minutes, on your evening' },
      { title: 'Build a balanced college list', when: 'By June 30' },
      { title: 'Draft your Common App essay', when: 'July to August' },
      { title: 'Early Decision / Early Action', when: 'Deadlines from November 1' },
    ],
    plans: [
      { id: 'us-call', name: 'Strategy call', price: '$79', market: 'about $230/hour', desc: '45 minutes on your college list, essays or any one decision.' },
      { id: 'us-essay', name: 'Essay pack', price: '$299', market: '$1,000-$5,000', desc: 'Three rounds of feedback on your main essay, back within 48 hours.' },
      { id: 'us-full', name: 'Full application', price: '$1,200', market: 'about $6,500', desc: 'Up to 8 colleges: list, all essays, deadlines and a final check.', featured: true },
      { id: 'us-premium', name: 'Premium', price: '$2,500', market: '$8,000-$20,000', desc: 'Up to 12 colleges, interview practice and financial aid basics.' },
    ],
    seasonal: { title: 'Early Decision sprint:', text: 'limited spots for focused help in October and November.' },
    tools: [
      { name: 'College list builder', desc: 'Sort colleges into reach, target and likely in a few clicks.' },
      { name: 'Supplemental essay guides', desc: 'What each college is really asking, prompt by prompt.' },
      { name: 'Deadline tracker', desc: 'Every ED, EA and RD date for your list in one place.' },
    ],
    sessionTimes:
      'Live sessions run on US evenings and weekends. West Coast families get the widest choice of times. Essay feedback is written and comes back within 48 hours.',
    partnerExample: 'a student loan comparison or SAT prep',
    startYearQuestion: 'I start college in…',
    startYears: ['Fall 2027', 'Fall 2028', '2029 or later'],
    needs: ['College list', 'Common App essay', 'Supplemental essays', 'Interviews', 'SAT / ACT prep', 'Financial aid'],
    timeZone: 'America/New_York',
    timeZoneLabel: 'US Eastern time',
    slots: ['17:00', '18:30', '20:00'],
    prep: ['Your GPA and any test scores', 'A few colleges you are thinking about', 'Any essay ideas or drafts'],
    counsellorLine: 'Studied at [US university] · US admissions specialist',
    timeline: [
      { when: 'By June 30', title: 'Balanced college list', note: 'Reach, target and likely colleges' },
      { when: 'July - August', title: 'Common App essay', note: 'Ideas, first draft, two rounds of feedback' },
      { when: 'September', title: 'Supplemental essays', note: 'One plan per college' },
      { when: 'From Nov 1', title: 'Early Decision / Early Action', note: 'Check each college’s exact date' },
      { when: 'From October', title: 'Financial aid forms', note: 'FAFSA and CSS Profile where needed' },
      { when: 'January', title: 'Regular Decision', note: 'Most deadlines fall in early January' },
    ],
    tasks: ['Add 5 colleges you like to your list', 'Write down 3 essay ideas', 'Upload your transcript or GPA', 'Ask a teacher about a recommendation letter'],
    essaysTitle: 'Essays',
    essays: [
      { name: 'Common App personal essay', detail: '650 words max' },
      { name: 'Supplemental essays', detail: 'Added when your list is ready' },
    ],
    suggestedPlanId: 'us-full',
    bringItem: 'your GPA and a few colleges you like',
    extras: [
      { name: 'Compare student loans', desc: 'Private lenders, side by side' },
      { name: 'SAT / ACT prep', desc: 'Live tutoring in your evening' },
    ],
  },
  uk: {
    code: 'uk',
    hreflang: 'en-GB',
    seo: {
      title: 'Affordable UCAS and personal statement help',
      description:
        'One-to-one help with UCAS course choices, your personal statement and Clearing from counsellors who studied in the UK. Full UCAS support for £399. Free 20-minute plan call.',
    },
    label: 'UK',
    longLabel: 'the UK',
    systemName: 'UCAS',
    eyebrow: 'For students applying through UCAS',
    heroSub:
      'One-to-one help with course choices, your personal statement and Clearing, from counsellors who studied in the UK. Full UCAS support for £399.',
    previewSteps: [
      { title: 'Free plan call', when: '20 minutes, on your evening' },
      { title: 'Shortlist your 5 courses', when: 'June to July' },
      { title: 'Answer the personal statement questions', when: 'Final draft by September' },
      { title: 'Submit to UCAS', when: '15 October (Oxbridge, medicine) or January' },
    ],
    plans: [
      { id: 'uk-call', name: 'Strategy call', price: '£49', market: '£75-£295', desc: '45 minutes on course choices, your statement or one decision.' },
      { id: 'uk-ps', name: 'Personal statement pack', price: '£149', market: 'about £495', desc: 'Three rounds of feedback on all three questions, back within 48 hours.' },
      { id: 'uk-full', name: 'Full UCAS package', price: '£399', market: '£495 and up', desc: 'Five course choices, statement, reference check and offer strategy.', featured: true },
      { id: 'uk-med', name: 'Medicine or Oxbridge', price: '£599', market: '£800-£1,600 a month', desc: 'A specialist, admissions test plan and interview practice.' },
    ],
    seasonal: { title: 'Results day Clearing hotline:', text: '£29 for a counsellor on call when your results come out in August.' },
    tools: [
      { name: 'Clearing checklist', desc: 'What to do, in order, if results day does not go to plan.' },
      { name: 'Personal statement question guides', desc: 'How to answer each of the three UCAS questions well.' },
      { name: 'Course finder', desc: 'Compare entry requirements for the courses you like.' },
    ],
    sessionTimes: 'Live sessions run on UK weekday evenings and weekends. Statement feedback is written and comes back within 48 hours.',
    partnerExample: 'student accommodation or UCAT prep',
    startYearQuestion: 'I start university in…',
    startYears: ['September 2027', 'September 2028', '2029 or later'],
    needs: ['Course choices', 'Personal statement', 'Admissions tests (UCAT, LNAT…)', 'Interviews', 'Clearing', 'Medicine or Oxbridge'],
    timeZone: 'Europe/London',
    timeZoneLabel: 'UK time',
    slots: ['17:00', '18:30', '20:00'],
    prep: ['Your predicted grades', 'Two or three courses you like', 'Any draft of your personal statement'],
    counsellorLine: 'Studied at [UK university] · UCAS specialist',
    timeline: [
      { when: 'June - July', title: 'Shortlist 5 courses', note: 'Use entry requirements and your predicted grades' },
      { when: 'By September', title: 'Personal statement', note: 'Three question answers, two rounds of feedback' },
      { when: '15 October', title: 'Oxbridge, medicine, dentistry, vet', note: 'Early UCAS deadline' },
      { when: 'Mid-January', title: 'UCAS equal-consideration deadline', note: 'For most other courses' },
      { when: 'August', title: 'Results day and Clearing', note: 'Our hotline is ready if you need it' },
    ],
    tasks: ['Shortlist 5 courses in the course finder', 'Note your predicted grades', 'Write rough answers to the 3 statement questions', 'Check admissions tests for your courses'],
    essaysTitle: 'Personal statement',
    essays: [
      { name: 'Question 1: why this course', detail: 'Part of your 4,000-character statement' },
      { name: 'Question 2: how school prepared you', detail: 'Part of your statement' },
      { name: 'Question 3: experience outside school', detail: 'Part of your statement' },
    ],
    suggestedPlanId: 'uk-ps',
    bringItem: 'your predicted grades and two or three courses you like',
    extras: [
      { name: 'Student accommodation', desc: 'Compare halls near your universities' },
      { name: 'Clearing hotline', desc: '£29 for a counsellor on results day' },
    ],
  },
}

export const FAQ = (c: CountryContent) => [
  {
    q: 'Are the counsellors really based in India?',
    a: `Yes. Each counsellor studied in the US or UK and passes our training on ${c.systemName} before taking students. Their profile shows where they studied.`,
  },
  {
    q: 'Will you write my essay or personal statement?',
    a: 'No. We coach you through ideas, structure and edits, but every word stays yours. Universities expect that, and so do we.',
  },
  { q: 'When do sessions happen?', a: c.sessionTimes },
  {
    q: 'Do you earn money from partners?',
    a: `Sometimes. If you choose a partner offer such as ${c.partnerExample}, we may earn a referral fee. We always say so, it never changes our advice, and partner offers are off unless you switch them on.`,
  },
  { q: 'Can parents join?', a: 'Yes. Students under 18 add a parent’s email when they sign up, and parents can join any call.' },
]
