# CLAUDE.md — Apna Counsellor Global (international website)

Read this first. It holds the business context, the decisions already made, and the state of the code, so you do not need to re-derive them.

---

## 1. The business in one paragraph

**Apna Counsellor** (apnacounsellor.in) is an Indian startup that wins students through **SEO** and hands the counselling to **partner providers**. Today it serves Indian engineering and medical admissions (JoSAA, NEET, MHT-CET, COMEDK, CSAB…): college predictors, choice filling, cutoff data, mentorship. **Most revenue comes from commissions**, not counselling fees: education-loan referrals to banks, and hostel referrals near colleges.

The founder now wants to **launch in the USA and UK** (Germany later) for **local students of those countries**, with **counsellors based in India**. The main advantage is price: we charge about a third of local prices.

---

## 2. Decisions already made (do not reopen unless asked)

| Topic | Decision |
| --- | --- |
| Audience | Local students in the **USA** (Common App) and **UK** (UCAS). Germany is a waitlist only. |
| Delivery | Counsellors in India who **studied in the US/UK**, trained on each system. Say openly that the team is in India. |
| Launch order | UK pilot (statements, then Clearing in Aug 2027); USA by June 2027 before essay season; Germany later and only with German-speaking counsellors. |
| Brand | "Apna Counsellor Global" is a **working name**. A separate global brand is recommended ("apna" reads as Hindi). Brand lives in `BRAND` in `src/config/site.ts`. |
| Positioning | "Expert admissions help at a third of the usual price, from counsellors who studied in the US and UK." Published prices. Free 20-min plan call first. |
| Ethics rules (hard) | **No ghostwriting** (we coach, never write essays or statements; the AI tools must not either). **Never guarantee admission.** **Disclose every referral commission**. Partner offers are opt-in, off by default. **No invented reviews, stats or counsellor profiles** (use `[placeholders]`). |
| Dropped from the Indian menu | B2B / Direct / Management-quota / Donation-based admissions (they read as buying a seat in the US/UK), Featured universities and paid university promotion (conflict of interest), University reviews (until real and verified), physical book sales, visa help, international accommodation, health/life insurance (not needed by local students; keep for a later "Indian students going abroad" product). |
| Kept, reshaped | Admissions → US colleges / UCAS / Medicine & Oxbridge / Clearing. Mentorship → 1-to-1 counselling. Test series → SAT/ACT, UCAT/LNAT/TMUA, mocks. Banking → scholarships, US financial aid, US loan comparison, UK Student Finance guide (no commission). AI tools → assistant, list builder / course finder, deadline tracker, plan PDF. Accommodation → UK only. |

### Prices (in `src/config/site.ts`)

| | USA | UK | Market price used for comparison |
| --- | --- | --- | --- |
| Strategy call (45 min) | $79 | £49 | ~$230/hr US average; £75–£295 UK |
| Essay / personal statement pack (3 rounds, 48h) | $299 | £149 | $1,000–$5,000 US; ~£495 UK |
| Full package | $1,200 (8 colleges) | £399 (5 UCAS choices) | ~$6,500 US typical |
| Premium | $2,500 (12 colleges + interviews) | £599 (medicine / Oxbridge) | $8k–$20k US; £800–£1,600/month UK |
| Seasonal | Early Decision sprint | £29 Clearing hotline | — |

---

## 3. Market research summary (full doc: https://claude.ai/artifact/4Piw79JqqrCHcVcnRPRkn4)

Formula: TAM = applicants × % who pay for help × average spend. SAM = reachable online, price-sensitive buyers × our price. SOM = realistic share by year 3. Hire rates and average spend are **assumptions**.

| | TAM | SAM | SOM (yr 3) |
| --- | --- | --- | --- |
| USA | ~$918M (1.53M Common App applicants × 15% × $4,000) | ~$80M | ~$0.8M (~800 families) |
| UK | ~£9.0M (344,760 UK 18-yr-old applicants; competitive group 41,010) | ~£2.0M | ~£61k (~300 students) |
| Germany | ~€4.6M | ~€0.26M | ~€5k: not worth it with an English-only team |

Key insights:
- Commission lines (loans, hostels) are **weak for local US/UK students**: federal loans and UK Student Finance pay no commission; US first-years mostly live on campus. Counselling fees must pay their way. Commissions get stronger for *Indian students going abroad* (a possible later product: loans, accommodation, Germany blocked account €11,904/yr, insurance).
- **Time zones:** US East 4–9pm = 2:30–7:30am IST (night shift); US West = 5:30–10:30am IST (easy); UK and Germany = late evening IST.
- **Compliance:** EU has no adequacy decision for India → Standard Contractual Clauses (UK: IDTA). Most applicants are under 18 → parent consent and parent pays. 14-day cooling-off for UK/EU online buyers. UK loan referrals need FCA credit-broking authorisation. IECA (US) warns against consultants taking referral commissions → disclose.
- **Competitors:** Crimson ($40k–$70k), Empowerly ($10.7k–$32k), CollegeAdvisor, Collegewise ($330/hr), IvyWise, CollegeVine (free AI + ~$60 reviews), AI tools (free–$20/mo); UK: Oxbridge Applications (£495 statement), Medic Mind / MyUCAT, freelancers (£75/hr). Most hide prices → **published prices are a differentiator**.
- Peak seasons: US Jun–Jan (ED/EA Nov 1/15, RD early Jan); UK Jun–Oct statements, 15 Oct early deadline, mid-Jan main deadline, August Clearing.

---

## 4. The code

**Stack:** Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/postcss`), Supabase (`@supabase/ssr`: Google login, email links, Postgres), Cal.com API v2 (booking), Playwright (e2e). Moved from Vite on 2026-12-13; the old Vite version is in `../apna-counsellor-global-website-vite-backup`.

```bash
npm install
npm run dev          # http://localhost:3000 (demo mode without keys)
npm run build        # must pass before saying something works
npm run test:e2e     # Playwright: builds, starts on :3100 in demo mode, 19 tests
npm run lint
```

Environment variables: see `.env.example`. Without Supabase/Cal.com keys the site runs in **demo mode** (sample slots, bookings kept in the browser). Production refuses demo bookings unless `ALLOW_DEMO_MODE=true`.

### Routes

| Route | What |
| --- | --- |
| `/` | Country chooser; the `x-default` hreflang page |
| `/us`, `/uk` | Country homepages |
| `/{country}/{section}` | Section pages. US uses `/us/counseling`, UK `/uk/counselling` (`slugs` in `menu.ts`) |
| `/{country}/{section}/{item}` | One SEO page per menu item / free tool. Single-country items 308-redirect to their country |
| `/get-started?country=uk` | Onboarding (noindex) |
| `/dashboard`, `/login`, `/auth/callback`, `/auth/signout` | Account (noindex) |
| `/privacy`, `/refunds`, `/partner-disclosure`, `/terms` | Policies (drafts) |
| `/api/slots`, `/api/book`, `/api/waitlist` | Route handlers |
| `/sitemap.xml`, `/robots.txt` | Generated |

### Files

| Path | Purpose |
| --- | --- |
| `src/config/site.ts` | **All copy per country**: SEO title/description, hero, plans and prices, timeline, tasks, onboarding options, demo slot times (24h, counsellor zone), FAQ. `BRAND`, `SITE_URL`. |
| `src/config/menu.ts` | **Menu + section/item page content**: `countries`, `summary`, `details` (SEO body copy), `points`, `price`, `status: 'soon'`, `partnerNote`, section `slugs`. |
| `src/config/policies.ts` | Policy page text (drafts with `[placeholders]`). |
| `src/lib/i18n.ts` | `loc()` (US spelling, brand excluded), `sectionPath`/`itemPath`/`itemHref`, `equivalentPath()` for the country switch, `alternates()` for hreflang. |
| `src/lib/store.tsx` | Client state (`country`, `profile`, `tasksDone`, `waitlists`), localStorage key `acg:v2`, read after hydration (`hydrated` flag). |
| `src/lib/auth.tsx` | `AuthProvider` / `useAuth()`: Supabase user, `signInWithGoogle()`, `sendMagicLink()`. |
| `src/lib/supabase/` | Browser client and server client (cookies). **No secret key**: Supabase project ACG (`cuuidtepnfoltwdxeola`) uses RLS only. |
| `src/proxy.ts` | Refreshes the Supabase session on account/API routes only (marketing pages stay static). |
| `src/lib/cal.ts` | Cal.com slots and bookings (one event type per country; parent added as guest); `demoSlots()`. |
| `src/lib/booking.ts` | `parseBooking()`: shared validation for the form and `/api/book`. |
| `src/lib/dates.ts` | Time-zone helpers (`zonedTimeToUtc`, `dayLabel`, `timeLabel`, `zoneName`), `isEmail`. Slots are shown in the **student's** time zone. |
| `src/lib/ics.ts` | "Add to calendar" .ics download. |
| `src/components/` | `Header` (dropdown ≥1340px, accordion below), `Footer`, `CountrySwitch` (links to the same page in the other country), `WaitlistButton`, `TrackLink`, `PolicyPage`, `ui.tsx`. |
| `supabase/migrations/` | `bookings` (anyone inserts, users read own rows by user_id or email), `waitlist` (insert only; duplicates return 23505, treated as success), `task_progress` (own rows), `claim_bookings()` RPC called in `/auth/callback`. Applied to project ACG on 2026-12-14. |
| `tests/e2e/` | Onboarding (UK parent → dashboard "Hi Priya, here is Arjun's plan"), validation, redirects, hreflang, sitemap, spelling, waitlists, login, mobile menu, no horizontal scroll at phone width. Fails on any console error. |

### Design tokens (`src/app/globals.css` `@theme`)
ink `#101828`, body `#344054`, muted `#475467`, line `#E4E7EC`, ground `#F6F7F9`, brand `#2F54EB`, brand-dark `#1D39C4`, brand-soft `#EEF2FF`. Fonts via `next/font`: Inter (body), Space Grotesk (headings). Touch targets ≥44px, visible focus ring.

### Gotchas already hit (keep these fixes)
1. **Effects must not return a value** (`useEffect(() => { window.scrollTo(0, 0) })`, block body).
2. **Header width:** desktop menu only at ≥1340px, header `max-w-[1320px]` + `whitespace-nowrap`, dropdowns reset to `whitespace-normal`.
3. **Do not set `dynamicParams = false` on `[country]/layout.tsx`**: it 404s the redirect URLs (`/us/counselling`, `/us/admissions/ucas`).
4. **Item `generateStaticParams` only receives `{ country }`** (the section generator is in a page, not a layout), so it returns `section` + `item` itself.
5. Saved browser state is read in an effect after hydration; check `hydrated` before showing empty states.
6. Server Components cannot pass `onClick` to links: use `TrackLink` for tracked CTAs.

## 5. What is placeholder / TODO (search the code for `TODO`)

Done on 2026-12-13: Next.js + SEO (clean URLs, hreflang, metadata, sitemap, robots, JSON-LD, local spelling), Cal.com booking with time-zone conversion, Supabase bookings + waitlists, Google login + email links, policy pages (drafts), an SEO page per menu item/free tool, Playwright e2e.

Still to do:
1. **Connect the services**: Supabase is set up (project ACG). Still to do: the Google OAuth client + switch on Google in Supabase, Supabase redirect URLs, Cal.com event types, env vars on Vercel. The Cal.com calls are written against API v2 docs but **not yet tested against a live account**.
2. **Payments:** Stripe Checkout, USD and GBP, refund on first session ("Choose package" is a stub).
3. **Emails:** reminders 24h and 1h before (Cal.com workflows can do this), parent copies of payments.
4. **Essay uploads** (Supabase Storage) are not built. Task progress is saved per user for signed-in users, in localStorage otherwise.
5. **Content:** real counsellor profiles and photos, verified Trustpilot reviews, legal review of the policy pages, longer guides for SEO.
6. **Free tools** (all "Coming soon"): AI assistant (must refuse to write essays), college list builder, course finder, deadline tracker, plan PDF.
7. **Analytics:** wire `track()` to GA4 or PostHog after consent; funnel = `cta_clicked → onboarding_step_viewed(1..4) → call_booked`.
8. **Legal:** cookie banner (EU/UK), SCCs/IDTA for data sent to India, UK Ltd / US LLC named in the footer.
9. Item slugs are shared across countries, so the US has `/us/counseling/personal-counsellor`. Add per-country item slugs if that matters for SEO.
10. The claude.ai single-file preview (`build:single`) no longer exists; the live preview link in section 6 shows the old Vite version.

## 6. Links

- Market research doc: https://claude.ai/artifact/4Piw79JqqrCHcVcnRPRkn4
- Design prototype (canvas: homepage, onboarding, dashboard): https://claude.ai/artifact/W5TBcMZymbStXcbv9WRXKm
- Live coded preview: https://claude.ai/artifact/CJMu6kGRzzTUcFNepYemEa
- Current Indian site: https://www.apnacounsellor.in/

## 7. Working rules for this repo

- Keep copy and prices in `src/config/*`, not in page components.
- Plain, simple English; short sentences. US spelling on US pages, UK spelling on UK pages.
- Use a plain hyphen "-" in UI text, never em or en dashes (owner's preference).
- Every new paid or partner feature: show the price, disclose any commission, keep it opt-in.
- Check accessibility: real buttons and links, labels on inputs, `aria-pressed` / `aria-expanded`, 44px targets, works at 390px width.
- Run `npm run build && npm run test:e2e` before saying something works.
