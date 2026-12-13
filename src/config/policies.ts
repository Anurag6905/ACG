// Policy pages. DRAFTS: have a lawyer review them before launch. [Square brackets] are placeholders.
import { BRAND } from './site'

export interface PolicySection { heading: string; paras: string[] }
export interface Policy { slug: string; title: string; description: string; updated: string; sections: PolicySection[] }

const contact = `Email ${BRAND.supportEmail} or write to ${BRAND.company}, ${BRAND.address}.`

export const POLICIES: Policy[] = [
  {
    slug: 'privacy',
    title: 'Privacy & GDPR',
    description: 'What personal data we collect, why, who we share it with, how it is protected when it is handled in India, and your rights.',
    updated: '[Date]',
    sections: [
      { heading: 'Who we are', paras: [`${BRAND.company} ("we") runs ${BRAND.name}. We are the data controller for the personal data described here. ${contact}`] },
      {
        heading: 'What we collect',
        paras: [
          'Details you give us: your name, email, whether you are a student or a parent, the student’s name, your start year, what you need help with, the time of your call, a parent or guardian email if you are under 18, and anything you upload, such as essay drafts.',
          'If you sign in with Google, we receive your name, email address and profile picture from Google. We do not get your Google password or access to your other Google data.',
          'Technical data: a sign-in cookie that keeps you logged in, and, only if you agree, analytics about how the site is used.',
        ],
      },
      {
        heading: 'Why we use it, and our legal basis',
        paras: [
          'To book and run your calls and counselling (contract). To keep your account secure and prevent abuse (legitimate interests). To send partner offers, only if you switch them on, and to run analytics, only if you accept them (consent). You can withdraw consent at any time.',
        ],
      },
      {
        heading: 'Students under 18',
        paras: [
          'Students under 18 must give a parent or guardian’s email when they sign up. We copy that parent on bookings and payments, and a parent must agree to any paid service. We do not knowingly accept students under 13.',
        ],
      },
      {
        heading: 'Who we share it with',
        paras: [
          'Our counsellors, who are based in India. Service providers who process data for us under contract: Supabase (database and sign-in), Cal.com (call booking and calendar invites), Google (sign-in, only if you choose it), our email provider [name] and our payment provider [name]. Partner companies only receive your details if you switch partner offers on and choose an offer.',
          'We never sell your personal data.',
        ],
      },
      {
        heading: 'Data handled in India',
        paras: [
          'Our counsellors work from India. India does not have an "adequacy decision" from the UK or the EU, so we protect transfers with the European Commission’s Standard Contractual Clauses and, for UK data, the UK International Data Transfer Addendum. You can ask us for a copy.',
        ],
      },
      { heading: 'How long we keep it', paras: ['We keep account and booking data while your account is open and for [period] afterwards, and payment records for as long as tax law requires. You can ask us to delete your account at any time.'] },
      {
        heading: 'Your rights',
        paras: [
          'You can ask to see, correct, delete or download your data, object to how we use it, or restrict it. US residents may have similar rights under state law. To use any of these rights, contact us. We reply within one month.',
          'If you are unhappy, you can complain to the UK Information Commissioner’s Office (ico.org.uk) or the data protection authority where you live.',
        ],
      },
      { heading: 'Cookies', paras: ['We use one essential cookie to keep you signed in. We will only set analytics cookies if you accept them in our cookie banner.'] },
    ],
  },
  {
    slug: 'refunds',
    title: 'Refund policy',
    description: 'First-session refunds, the 14-day cooling-off period for UK and EU buyers, and how to ask for your money back.',
    updated: '[Date]',
    sections: [
      { heading: 'The free plan call', paras: ['The 20-minute plan call is free. We never ask for a card to book it.'] },
      { heading: 'First session refund', paras: ['If your first paid session is not useful, tell us within 7 days and we refund the full package price, no questions asked.'] },
      {
        heading: '14-day cooling-off period (UK and EU)',
        paras: [
          'If you live in the UK or the EU, you can cancel within 14 days of buying for a full refund. If you ask us to start within those 14 days and then cancel, we refund the price minus the sessions or feedback rounds already delivered.',
        ],
      },
      { heading: 'Packages you have started', paras: ['After the first session, you can cancel at any time and we refund the sessions and feedback rounds you have not used, at [pro-rata rate].'] },
      { heading: 'Moving a call', paras: ['You can move a call for free up to 24 hours before it starts, using the link in your confirmation email.'] },
      { heading: 'How to ask for a refund', paras: [`${contact} We reply within 2 working days and refund to the original payment method within 5 working days of agreeing.`] },
      { heading: 'Results', paras: ['No one can guarantee an admission or offer, so refunds never depend on admission results.'] },
    ],
  },
  {
    slug: 'partner-disclosure',
    title: 'Partner disclosure',
    description: 'How we make money, which partners may pay us a referral fee, and why it never changes our advice.',
    updated: '[Date]',
    sections: [
      { heading: 'How we make money', paras: ['Mostly from counselling fees, which are published on our website. Some optional partner offers may also pay us a referral fee.'] },
      {
        heading: 'Partner offers',
        paras: [
          'US: private student loan comparisons and test preparation. UK: student accommodation and admissions test preparation. If you choose one of these offers through us, the partner may pay us a referral fee. You do not pay more because of it.',
          'Partner offers are off unless you switch them on, and every partner offer on the site is labelled.',
        ],
      },
      {
        heading: 'What we never do',
        paras: [
          'We never take money from universities or colleges, and we never rank or recommend a university because someone paid us. We earn nothing from US federal student loans or UK Student Finance, and we always tell you to look at those first.',
          'A referral fee never changes our advice. If a partner offer is not right for you, your counsellor will say so.',
        ],
      },
      { heading: 'Current partners', paras: ['[List each partner and the type of fee here once agreements are signed.]'] },
    ],
  },
  {
    slug: 'terms',
    title: 'Terms of service',
    description: 'The rules for using our website and counselling services: what we do, what we never do, payments and cancellations.',
    updated: '[Date]',
    sections: [
      { heading: 'Who we are', paras: [`These terms are between you and ${BRAND.company}. ${contact}`] },
      {
        heading: 'What we provide',
        paras: [
          'Admissions counselling and coaching for students applying to universities and colleges in the US and UK. Our counsellors studied in those countries and work from India. Sessions are online.',
        ],
      },
      {
        heading: 'Your work stays yours',
        paras: [
          'We coach you on ideas, structure and edits, but we never write essays, personal statements or any part of an application for you. Universities expect your own work, and so do we. Our AI tools follow the same rule.',
        ],
      },
      { heading: 'No guarantees', paras: ['Admission decisions are made by universities. No one can guarantee you a place, and we never will.'] },
      {
        heading: 'Students under 18',
        paras: ['If you are under 18, a parent or guardian must agree to these terms and to any purchase. Parents are welcome to join calls.'],
      },
      {
        heading: 'Prices and payment',
        paras: ['Prices are shown on our website in US dollars or pounds sterling and include any taxes we must charge. See our Refund policy for cancellations and refunds.'],
      },
      { heading: 'Accounts', paras: ['Keep your sign-in details private. You can sign in with Google or with an email link. Tell us straight away if you think someone else has used your account.'] },
      { heading: 'Our liability', paras: ['We take reasonable care in our advice. We are not liable for admission decisions, missed deadlines that were your responsibility, or losses we could not reasonably foresee. Nothing in these terms limits rights you have by law.'] },
      { heading: 'Law', paras: ['These terms are governed by the law of [England and Wales]. If you live in the UK, the EU or the US, you keep the consumer rights of where you live.'] },
    ],
  },
]

export const findPolicy = (slug: string) => POLICIES.find((p) => p.slug === slug)
