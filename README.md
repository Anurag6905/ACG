# Apna Counsellor Global — international website

The website for US and UK students: country homepages, a page for every service and free tool, a 4-step onboarding that books a free plan call, and a student dashboard.

Built with **Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4**, with **Supabase** (Google login, email links, database) and **Cal.com** (call booking).

## Run it

```bash
npm install
cp .env.example .env.local   # optional: without keys the site runs in demo mode
npm run dev                  # http://localhost:3000
npm run build && npm start   # production build
npm run test:e2e             # Playwright tests (builds and starts the site in demo mode)
npm run lint                 # oxlint
```

The first time you run the tests: `npx playwright install chromium`.

## Demo mode vs live

| Without keys (demo mode) | With keys (live) |
| --- | --- |
| Sample call times from `slots` in `src/config/site.ts` | Real free times from Cal.com, per country |
| Bookings saved in this browser only (Supabase still saves them if connected) | Booked in Cal.com (confirmation email + calendar invite, parent added as a guest) and saved in Supabase |
| Waitlist joins are logged | Saved to the Supabase `waitlist` table |
| Log in is switched off | Google login and email sign-in links |

Demo mode works in development. In production it is **off** unless you set `ALLOW_DEMO_MODE=true`, so real visitors never get a fake booking.

## Setting up the services

### 1. Supabase (login, bookings, waitlists)

Project: **ACG** (`cuuidtepnfoltwdxeola`), already set up with `supabase/migrations/20261213000000_init.sql`.
The site only needs the URL and the **publishable** key; row-level security controls access, so no secret key is used anywhere.

1. Authentication → URL Configuration: set the Site URL to your live domain and add `https://YOUR-DOMAIN/auth/callback` (plus your Vercel preview domain, if you test login on previews) and `http://localhost:3000/auth/callback` to the redirect URLs.

### 2. Google login

1. Google Cloud Console → APIs & Services → Credentials → Create OAuth client ID (Web application).
2. Authorised redirect URI: `https://cuuidtepnfoltwdxeola.supabase.co/auth/v1/callback`.
3. Supabase → Authentication → Providers → Google: paste the client ID and secret and switch it on.

### 3. Cal.com (booking)

1. Create a 20-minute event type for US counsellors and one for UK counsellors, with their working hours and a video location.
2. Settings → Developer → API keys: create a key.
3. Set `CAL_API_KEY`, `CAL_EVENT_TYPE_ID_US` and `CAL_EVENT_TYPE_ID_UK`.

### 4. Vercel

Import the repo, add the variables from `.env.example` in Project → Settings → Environment Variables (set `NEXT_PUBLIC_SITE_URL` to the real domain), and deploy. For a preview with no services connected, set `ALLOW_DEMO_MODE=true`.

## Where things live

| Path | What it is |
| --- | --- |
| `src/config/site.ts` | **All copy, prices, deadlines, demo call times and FAQ for each country**, plus SEO titles. `BRAND`, `SITE_URL`. |
| `src/config/menu.ts` | **Main menu and every service page** (summary, body copy, points, price, status, partner note). |
| `src/config/policies.ts` | Privacy, refund, partner disclosure and terms text (drafts for legal review). |
| `src/app/[country]/…` | `/us` and `/uk` homepages, section pages (`/us/admissions`) and item pages (`/uk/admissions/clearing`). |
| `src/app/get-started/` | Onboarding (country → goals → book a call → save plan). |
| `src/app/dashboard/` | Student dashboard. Signed-in users see their booking from Supabase. |
| `src/app/login/`, `src/app/auth/` | Google / email sign-in, the auth callback and sign-out. |
| `src/app/api/` | `slots`, `book` and `waitlist` route handlers. |
| `src/app/sitemap.ts`, `robots.ts` | Sitemap with hreflang alternates; robots rules. |
| `src/lib/i18n.ts` | Country URLs, the "same page in the other country" logic, hreflang, US spelling (`loc()`). |
| `src/lib/cal.ts`, `src/lib/supabase/` | Cal.com and Supabase clients. |
| `tests/e2e/` | Playwright tests. |

## SEO

- Every page is server-rendered with its own title, description and canonical URL.
- Pages that exist in both countries have `hreflang` links (`en-US`, `en-GB`, `x-default` → `/`).
- US pages use US spelling ("counselor", `/us/counseling`); UK pages use UK spelling. Wrong-country or wrong-spelling URLs redirect permanently (308).
- Structured data: Organization, ProfessionalService with offers, FAQPage, BreadcrumbList, Service.
- `/get-started`, `/dashboard` and `/login` are `noindex`.
