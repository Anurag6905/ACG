// Main menu and the content of each section page.
// `countries` says which country an item is for; the page shows the items for the selected country.
import type { CountryCode } from './site'

export interface MenuItem {
  slug: string
  label: string
  countries: CountryCode[]
  summary: string
  points: string[]
  price?: Partial<Record<CountryCode, string>>
  status?: 'live' | 'soon'
  partnerNote?: boolean
}

export interface MenuSection {
  slug: string
  label: string // short label in the header
  title: string // page title
  intro: string
  items: MenuItem[]
}

const BOTH: CountryCode[] = ['us', 'uk']

export const MENU: MenuSection[] = [
  {
    slug: 'admissions',
    label: 'Admissions',
    title: 'Admissions help',
    intro: 'Step-by-step help with the application system your country uses, from choosing where to apply to pressing submit.',
    items: [
      {
        slug: 'us-colleges',
        label: 'US colleges (Common App)',
        countries: ['us'],
        summary: 'Build a balanced college list and send strong applications through the Common App.',
        points: [
          'College list split into reach, target and likely',
          'Common App essay and every supplemental essay',
          'Early Decision and Early Action strategy',
          'Final check of every application before you submit',
        ],
        price: { us: 'Full application package: $1,200' },
      },
      {
        slug: 'ucas',
        label: 'UK universities (UCAS)',
        countries: ['uk'],
        summary: 'Choose your five courses and write a personal statement that answers all three UCAS questions well.',
        points: [
          'Shortlist of five courses that match your predicted grades',
          'Personal statement: three rounds of feedback',
          'Check of your reference and application form',
          'Choosing your firm and insurance offers',
        ],
        price: { uk: 'Full UCAS package: £399' },
      },
      {
        slug: 'medicine-oxbridge',
        label: 'Medicine & Oxbridge',
        countries: ['uk'],
        summary: 'Extra support for courses with the 15 October deadline, admissions tests and interviews.',
        points: [
          'Plan for the 15 October UCAS deadline',
          'Admissions test plan (UCAT, LNAT, TMUA and others)',
          'Interview practice, including MMI for medicine',
          'A specialist counsellor for your subject',
        ],
        price: { uk: 'Medicine or Oxbridge package: £599' },
      },
      {
        slug: 'clearing',
        label: 'Clearing (results day)',
        countries: ['uk'],
        summary: 'If results day does not go to plan, a counsellor helps you find and secure a place through Clearing.',
        points: [
          'Counsellor on call when results come out in August',
          'List of universities with places on your course',
          'What to say when you call a university',
          'Free Clearing checklist for everyone',
        ],
        price: { uk: 'Results day hotline: £29' },
      },
    ],
  },
  {
    slug: 'counselling',
    label: 'Counselling',
    title: '1-to-1 counselling',
    intro: 'A named counsellor who studied in the US or UK works with you from your first plan to your final offer.',
    items: [
      {
        slug: 'personal-counsellor',
        label: 'Personal counsellor packages',
        countries: BOTH,
        summary: 'One counsellor, one plan, regular calls and written feedback within 48 hours.',
        points: [
          'Free 20-minute plan call to start',
          'Same counsellor for the whole application',
          'Calls on your evenings and weekends',
          'Parents can join any call',
        ],
        price: { us: 'From $79 per call', uk: 'From £49 per call' },
      },
      {
        slug: 'essays',
        label: 'Essay & personal statement help',
        countries: BOTH,
        summary: 'Coaching on ideas, structure and edits. Every word stays yours: we never write essays for students.',
        points: [
          'Brainstorm session to find your best stories',
          'Three rounds of written feedback',
          'Feedback back within 48 hours',
          'Final proofread before you submit',
        ],
        price: { us: 'Essay pack: $299', uk: 'Personal statement pack: £149' },
      },
      {
        slug: 'interviews',
        label: 'Interview practice',
        countries: BOTH,
        summary: 'Mock interviews with honest feedback, so the real one feels familiar.',
        points: [
          'US: alumni and scholarship interviews',
          'UK: Oxbridge and medical school (MMI) interviews',
          'Recorded practice with written feedback',
        ],
        price: { us: 'Included in Premium ($2,500)', uk: 'Included in the £599 package' },
      },
    ],
  },
  {
    slug: 'test-prep',
    label: 'Test prep',
    title: 'Test prep',
    intro: 'Live tutoring and mock tests for the admissions tests your universities ask for.',
    items: [
      {
        slug: 'sat-act',
        label: 'SAT / ACT',
        countries: ['us'],
        summary: 'A diagnostic test, a study plan and live tutoring in your evening.',
        points: ['Diagnostic test to find your starting score', 'Weekly study plan', 'Live one-to-one tutoring'],
        status: 'soon',
      },
      {
        slug: 'uk-admissions-tests',
        label: 'UCAT, LNAT, TMUA',
        countries: ['uk'],
        summary: 'Preparation for the admissions tests used by medicine, law, maths and other competitive courses.',
        points: ['Which test your courses need, and when to book it', 'Timed practice sections', 'Live tutoring before test day'],
        status: 'soon',
      },
      {
        slug: 'mock-tests',
        label: 'Mock tests',
        countries: BOTH,
        summary: 'Full timed mock tests with a score report showing what to practise next.',
        points: ['Real test timing', 'Score report by section', 'Suggested next steps'],
        status: 'soon',
      },
      {
        slug: 'online-courses',
        label: 'Online courses',
        countries: BOTH,
        summary: 'Self-paced video courses for students who want to learn on their own schedule.',
        points: ['Short video lessons', 'Practice questions after each lesson'],
        status: 'soon',
      },
    ],
  },
  {
    slug: 'funding',
    label: 'Funding',
    title: 'Paying for university',
    intro: 'Plain-English guides to scholarships, financial aid and loans, so cost does not decide your future by surprise.',
    items: [
      {
        slug: 'scholarships',
        label: 'Scholarships',
        countries: BOTH,
        summary: 'Find scholarships and bursaries you can apply for, and plan the essays they ask for.',
        points: [
          'US: merit scholarships offered by colleges',
          'UK: university bursaries and scholarships',
          'Scholarship essays included in our essay packages',
        ],
      },
      {
        slug: 'financial-aid',
        label: 'Financial aid & grants',
        countries: ['us'],
        summary: 'Understand the FAFSA, the CSS Profile and grants before deadlines arrive.',
        points: ['Which forms each college on your list needs', 'Key documents to gather early', 'Financial aid basics included in Premium'],
      },
      {
        slug: 'student-loans',
        label: 'Compare student loans',
        countries: ['us'],
        summary: 'Federal student loans usually come first. If there is still a gap, compare private lenders side by side.',
        points: ['How federal and private loans differ', 'Private lenders compared on one page', 'No effect on our counselling advice'],
        partnerNote: true,
        status: 'soon',
      },
      {
        slug: 'student-finance-uk',
        label: 'UK Student Finance guide',
        countries: ['uk'],
        summary: 'A simple guide to tuition fee and maintenance loans from the government’s Student Finance service.',
        points: ['What you can borrow and when to apply', 'Documents parents may need', 'We do not earn anything from Student Finance'],
      },
      {
        slug: 'accommodation',
        label: 'Student accommodation',
        countries: ['uk'],
        summary: 'Compare halls and private student accommodation near the universities on your list.',
        points: ['Options near each university', 'What to check before you sign', 'Shown in your dashboard once you have offers'],
        partnerNote: true,
        status: 'soon',
      },
    ],
  },
  {
    slug: 'free-tools',
    label: 'Free tools',
    title: 'Free tools',
    intro: 'Free tools to plan your applications. Save your results with a free account.',
    items: [
      {
        slug: 'ai-assistant',
        label: 'AI counselling assistant',
        countries: BOTH,
        summary: 'Ask any admissions question, day or night. It explains and plans, but it does not write essays for you.',
        points: ['Answers about deadlines, tests and choices', 'Hands you to a human counsellor for big decisions', 'Never writes essays or statements'],
        status: 'soon',
      },
      {
        slug: 'college-list-builder',
        label: 'College list builder',
        countries: ['us'],
        summary: 'Sort colleges into reach, target and likely in a few clicks.',
        points: ['Add colleges you like', 'See where each one fits', 'Save the list to your plan'],
        status: 'soon',
      },
      {
        slug: 'course-finder',
        label: 'Course finder',
        countries: ['uk'],
        summary: 'Compare entry requirements for the courses you like.',
        points: ['Search by subject', 'Compare entry requirements', 'Save courses to your plan'],
        status: 'soon',
      },
      {
        slug: 'deadline-tracker',
        label: 'Deadline tracker',
        countries: BOTH,
        summary: 'Every deadline for your list in one place, with reminders.',
        points: ['US: ED, EA and RD dates', 'UK: 15 October and January UCAS deadlines', 'Email reminders'],
        status: 'soon',
      },
      {
        slug: 'plan-pdf',
        label: 'Your plan as a PDF',
        countries: BOTH,
        summary: 'Download your personal timeline and tasks as a PDF to share with parents or a school counsellor.',
        points: ['Made from your dashboard', 'Timeline, tasks and next call in one page'],
        status: 'soon',
      },
    ],
  },
]

export const findSection = (slug?: string) => MENU.find((s) => s.slug === slug)
