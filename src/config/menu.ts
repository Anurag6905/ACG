// Main menu and the content of each section page.
// `countries` says which country an item is for; the page shows the items for the selected country.
import type { CountryCode } from './site'

export interface MenuItem {
  slug: string
  label: string
  countries: CountryCode[]
  summary: string
  details: string[] // body copy for the item's own SEO page
  points: string[]
  price?: Partial<Record<CountryCode, string>>
  status?: 'live' | 'soon'
  partnerNote?: boolean
}

export interface MenuSection {
  slug: string
  /** Country-specific URL slug, e.g. US "counseling" vs UK "counselling". */
  slugs?: Partial<Record<CountryCode, string>>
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
        details: [
          "Most US colleges take applications through the Common App. You write one main essay for all of them, then extra 'supplemental' essays for each college. Deadlines differ by college and by round: Early Decision and Early Action usually fall on November 1 or 15, and Regular Decision in early January.",
          "Your counselor helps you build a list that is balanced between reach, target and likely colleges, plans every essay with you and checks each application before you press submit. We coach; every word of your essays stays yours, and no one can promise a place at any college.",
        ],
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
        details: [
          "In the UK you apply through UCAS. You can choose up to five courses, and you write one personal statement that every university sees. The statement now answers three questions: why you want to study the course, how school has prepared you, and what you have done outside school.",
          "Your counsellor helps you shortlist five courses that fit your predicted grades, gives written feedback on your answers to all three questions, and helps you choose your firm and insurance offers. We coach; we never write the statement for you, and no one can guarantee an offer.",
        ],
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
        details: [
          "Medicine, dentistry, veterinary science and all Oxford and Cambridge courses have an earlier UCAS deadline: 15 October. Many of these courses also ask for an admissions test, such as the UCAT for medicine or the LNAT for law, and most invite shortlisted students to an interview.",
          "A specialist counsellor plans your test preparation around the booking dates, helps you prepare a statement that suits the course, and runs practice interviews, including multiple mini interviews (MMI) for medicine.",
        ],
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
        details: [
          "Clearing is how universities fill places that are still free after results day in August. If you miss your offers, or you get better grades than you expected, you can find a new course through Clearing, often on the same day.",
          "For £29 a counsellor is on call on results day. They help you find courses with places, plan what to say when you phone a university, and weigh any offers you get. The Clearing checklist is free for everyone.",
        ],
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
    slugs: { us: 'counseling' },
    label: 'Counselling',
    title: '1-to-1 counselling',
    intro: 'A named counsellor who studied in the US or UK works with you from your first plan to your final offer.',
    items: [
      {
        slug: 'personal-counsellor',
        label: 'Personal counsellor packages',
        countries: BOTH,
        summary: 'One counsellor, one plan, regular calls and written feedback within 48 hours.',
        details: [
          "You get one named counsellor who studied in the country you are applying to. They stay with you from your first plan to your final choice, so you never have to explain your story twice.",
          "Calls run on your evenings and weekends, and written feedback comes back within 48 hours. Parents are welcome on any call. Start with a free 20-minute plan call, then buy single calls or a full package only if you need them.",
        ],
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
        details: [
          "Admissions readers want to hear your voice, so we never write essays or personal statements for students. Instead, we help you find your best stories, shape a clear structure and make your own words stronger.",
          "You get a brainstorm session, three rounds of written feedback (each back within 48 hours) and a final proofread. Our AI tools follow the same rule: they explain and plan, but they will not write your essay.",
        ],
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
        details: [
          "Many competitive courses and colleges interview applicants. In the US these are often alumni or scholarship interviews; in the UK, Oxford, Cambridge and medical schools interview most shortlisted students.",
          "You practise with a counsellor in a realistic mock interview, get the recording and written feedback, and practise again. Interview practice is included in the US Premium package and the UK Medicine or Oxbridge package.",
        ],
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
        details: [
          "Many US colleges are test-optional, but a strong SAT or ACT score can still help, especially for merit scholarships. A diagnostic test shows where you start and which test suits you better.",
          "Live one-to-one tutoring will run in your evening, with a weekly plan built around your test date. This service is not open yet: join the list and we will email you when it launches.",
        ],
        points: ['Diagnostic test to find your starting score', 'Weekly study plan', 'Live one-to-one tutoring'],
        status: 'soon',
      },
      {
        slug: 'uk-admissions-tests',
        label: 'UCAT, LNAT, TMUA',
        countries: ['uk'],
        summary: 'Preparation for the admissions tests used by medicine, law, maths and other competitive courses.',
        details: [
          "Some UK courses ask for an admissions test as well as your grades: the UCAT for most medical schools, the LNAT for some law courses and the TMUA for some maths and computer science courses. Each test has its own booking window and test dates.",
          "We will help you check which tests your courses need, practise timed sections and prepare with a tutor before test day. This service is not open yet: join the list and we will email you when it launches.",
        ],
        points: ['Which test your courses need, and when to book it', 'Timed practice sections', 'Live tutoring before test day'],
        status: 'soon',
      },
      {
        slug: 'mock-tests',
        label: 'Mock tests',
        countries: BOTH,
        summary: 'Full timed mock tests with a score report showing what to practise next.',
        details: [
          "A full mock test under real timing is the best way to find out what to practise next. Each mock comes with a score report by section.",
          "Mock tests will be available for the main US and UK admissions tests. This service is not open yet: join the list and we will email you when it launches.",
        ],
        points: ['Real test timing', 'Score report by section', 'Suggested next steps'],
        status: 'soon',
      },
      {
        slug: 'online-courses',
        label: 'Online courses',
        countries: BOTH,
        summary: 'Self-paced video courses for students who want to learn on their own schedule.',
        details: [
          "Short, self-paced video lessons for students who prefer to learn on their own schedule, with practice questions after each lesson.",
          "Courses are not open yet. Join the list and we will email you when they launch.",
        ],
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
        details: [
          "Scholarships and bursaries can lower the cost of university a lot, but each one has its own rules and deadlines. In the US many colleges offer merit scholarships; in the UK most universities offer bursaries and some offer scholarships.",
          "Your counsellor can help you find awards you are eligible for and plan the essays they ask for. Scholarship essays are covered by our essay packages, and the same rule applies: the words stay yours.",
        ],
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
        details: [
          "Most US colleges use the FAFSA, and some also use the CSS Profile, to decide how much need-based aid and how many grants you can get. Deadlines and required documents differ by college, so it pays to start early.",
          "We explain which forms each college on your list needs and which documents to gather. Financial aid basics are included in the Premium package. We are not financial advisers and do not fill in the forms for you.",
        ],
        points: ['Which forms each college on your list needs', 'Key documents to gather early', 'Financial aid basics included in Premium'],
      },
      {
        slug: 'student-loans',
        label: 'Compare student loans',
        countries: ['us'],
        summary: 'Federal student loans usually come first. If there is still a gap, compare private lenders side by side.',
        details: [
          "For most students, federal student loans come first: they usually have fixed rates and more repayment options than private loans. If there is still a gap, some families compare private lenders.",
          "We plan to show private lenders side by side on one page. This is a partner offer: if you take a loan through our page, we may earn a referral fee. We tell you this up front, it is off unless you choose it, and it never changes our advice.",
        ],
        points: ['How federal and private loans differ', 'Private lenders compared on one page', 'No effect on our counselling advice'],
        partnerNote: true,
        status: 'soon',
      },
      {
        slug: 'student-finance-uk',
        label: 'UK Student Finance guide',
        countries: ['uk'],
        summary: 'A simple guide to tuition fee and maintenance loans from the government’s Student Finance service.',
        details: [
          "Most UK students pay for university with tuition fee and maintenance loans from the government's Student Finance service. You apply each year, and the amount of maintenance loan you can get depends on household income.",
          "Our guide explains what you can borrow, when to apply and which documents parents may need. We do not earn anything from Student Finance, and we never refer you to a private lender instead of it.",
        ],
        points: ['What you can borrow and when to apply', 'Documents parents may need', 'We do not earn anything from Student Finance'],
      },
      {
        slug: 'accommodation',
        label: 'Student accommodation',
        countries: ['uk'],
        summary: 'Compare halls and private student accommodation near the universities on your list.',
        details: [
          "Once you have offers, you will need somewhere to live: university halls or private student accommodation. It is worth checking the contract length, what bills are included and how far you will travel each day.",
          "We plan to show options near the universities on your list in your dashboard. This is a partner offer: we may earn a referral fee if you book through us. We tell you this up front, it is off unless you choose it, and it never changes our advice.",
        ],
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
        details: [
          "The AI counselling assistant will answer admissions questions at any time of day: deadlines, tests, course choices and what happens next. For big decisions it hands you to a human counsellor.",
          "It will explain and plan, but it will never write essays or personal statements, and it will tell you so if you ask. This tool is not open yet: join the list and we will email you when it launches.",
        ],
        points: ['Answers about deadlines, tests and choices', 'Hands you to a human counsellor for big decisions', 'Never writes essays or statements'],
        status: 'soon',
      },
      {
        slug: 'college-list-builder',
        label: 'College list builder',
        countries: ['us'],
        summary: 'Sort colleges into reach, target and likely in a few clicks.',
        details: [
          "A balanced college list mixes reach, target and likely colleges, so you have good choices whatever happens. The list builder will help you sort colleges you like into those three groups.",
          "Save your list to your plan and your counselor can review it on your next call. This tool is not open yet: join the list and we will email you when it launches.",
        ],
        points: ['Add colleges you like', 'See where each one fits', 'Save the list to your plan'],
        status: 'soon',
      },
      {
        slug: 'course-finder',
        label: 'Course finder',
        countries: ['uk'],
        summary: 'Compare entry requirements for the courses you like.',
        details: [
          "The course finder will let you search by subject and compare entry requirements side by side, so you can shortlist five UCAS choices that fit your predicted grades.",
          "Save courses to your plan and your counsellor can review them on your next call. This tool is not open yet: join the list and we will email you when it launches.",
        ],
        points: ['Search by subject', 'Compare entry requirements', 'Save courses to your plan'],
        status: 'soon',
      },
      {
        slug: 'deadline-tracker',
        label: 'Deadline tracker',
        countries: BOTH,
        summary: 'Every deadline for your list in one place, with reminders.',
        details: [
          "Missing a deadline is the easiest way to lose a place. The tracker will collect every date for your list in one place and email you before each one.",
          "US students will see Early Decision, Early Action and Regular Decision dates for each college. UK students will see the 15 October and January UCAS deadlines. This tool is not open yet: join the list and we will email you when it launches.",
        ],
        points: ['US: ED, EA and RD dates', 'UK: 15 October and January UCAS deadlines', 'Email reminders'],
        status: 'soon',
      },
      {
        slug: 'plan-pdf',
        label: 'Your plan as a PDF',
        countries: BOTH,
        summary: 'Download your personal timeline and tasks as a PDF to share with parents or a school counsellor.',
        details: [
          "Download your personal timeline, tasks and next call as one PDF page, to share with parents or your school counsellor.",
          "The PDF is made from your dashboard, so it always matches your latest plan. This tool is not open yet: join the list and we will email you when it launches.",
        ],
        points: ['Made from your dashboard', 'Timeline, tasks and next call in one page'],
        status: 'soon',
      },
    ],
  },
]

/** The URL slug a section uses in a given country. */
export const sectionSlug = (s: MenuSection, c: CountryCode) => s.slugs?.[c] ?? s.slug

/** Finds a section by any of its slugs (so /us/counselling can redirect to /us/counseling). */
export const findSection = (slug?: string) => MENU.find((s) => s.slug === slug || Object.values(s.slugs ?? {}).includes(slug ?? ''))
