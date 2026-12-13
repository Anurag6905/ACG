# Apna Counsellor Global — international website

The website for US and UK students. It has a homepage, a 4-step onboarding that books a free plan call, and a student dashboard.

Built with **React 19 + TypeScript + Vite + Tailwind CSS v4 + React Router**.

## Run it

```bash
npm install
npm run dev          # local dev server at http://localhost:5173
npm run build        # production build in dist/ (upload to any static host: Netlify, Vercel, S3, Cloudflare Pages)
npm run build:single # one self-contained index.html in dist-single/ (used for the shareable preview)
```

## Where things live

| Path | What it is |
| --- | --- |
| `src/config/site.ts` | **All copy, prices, deadlines, time slots and FAQ for each country.** Edit this file to change text or prices. |
| `src/config/menu.ts` | **Main menu and the content of every section page** (Admissions, Counselling, Test prep, Funding, Free tools). Each item says which country it is for. |
| `src/pages/SectionPage.tsx` | One template for all 5 section pages (`/admissions`, `/admissions/ucas`, …) |
| `src/pages/Home.tsx` | Homepage: hero, how it works, pricing, free tools, counsellors, FAQ |
| `src/pages/Onboarding.tsx` | 4-step onboarding (country → goals → book call → save plan) with validation |
| `src/pages/Dashboard.tsx` | Student dashboard: next call, timeline, tasks, essays, suggested package, partner extras |
| `src/lib/store.tsx` | App state (country, saved profile, ticked tasks), kept in the browser's localStorage |
| `src/lib/api.ts` | **Backend stubs.** Replace these with real calls. |
| `src/lib/analytics.ts` | Funnel events (`cta_clicked`, `onboarding_step_viewed`, `call_booked`…). Connect to GA4 or PostHog. |
| `src/components/` | Header, footer, buttons, cards, selectable choices |

## What is real and what is a placeholder

**Working now:** country switch (USA/UK) with local prices; 4-step onboarding with required fields, email checks and an under-18 parent email; dates that are always the next 4 bookable days; a saved plan that the dashboard reads; tickable tasks; Germany waitlist; analytics hooks; keyboard and screen-reader friendly controls; mobile layout.

**To build next (search the code for `TODO`):**

1. **Booking:** connect `bookFreeCall()` to a scheduling tool (Cal.com or Calendly API) and real counsellor calendars. Times are converted to the student's time zone.
2. **Accounts:** email magic-link sign-in (Supabase Auth, Clerk or Auth0) in place of localStorage.
3. **Database:** students, bookings, tasks and essay uploads (Supabase or Postgres).
4. **Payments:** Stripe Checkout for the packages, in USD and GBP.
5. **CRM and emails:** confirmation email with a calendar invite, reminders 24 hours and 1 hour before the call, and parent copies.
6. **Content:** real counsellor profiles and photos, verified Trustpilot reviews, policy pages (privacy, refund, partner disclosure, terms), and the free tools as their own pages.
7. **Legal:** GDPR Standard Contractual Clauses for data sent to India, a cookie banner, and a UK/US company in the footer.

## SEO note (important, since SEO is the main channel)

This build is a single-page app with hash URLs (`/#/get-started`). That is fine for the product screens, but search engines need real HTML pages for the content. Before launch, either:

- move the site to **Next.js** (same React components, with server rendering and clean URLs such as `/us/college-essay-guide`), or
- keep Vite and add pre-rendering (`vite-plugin-ssr` / Vike) with `BrowserRouter`.

Plan for `/us/` and `/uk/` subfolders with `hreflang` tags and local spelling (counseling vs counselling).

## Demo tip

On the dashboard, **Reset demo** clears the saved plan so you can run the onboarding again.
