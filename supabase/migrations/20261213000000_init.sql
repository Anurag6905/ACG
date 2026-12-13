-- Bookings and waitlists for Apna Counsellor Global.
-- Run in the Supabase SQL editor, or with `supabase db push`.

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete set null,
  email text not null,
  name text not null,
  role text not null check (role in ('student', 'parent')),
  student_name text,
  under_18 boolean not null default false,
  parent_email text,
  country text not null check (country in ('us', 'uk')),
  start_year text not null,
  needs text[] not null default '{}',
  starts_at timestamptz not null,
  time_zone text not null,
  partner_offers boolean not null default false,
  cal_booking_uid text unique,
  meeting_url text,
  demo boolean not null default false,
  status text not null default 'booked' check (status in ('booked', 'cancelled', 'completed'))
);

create index if not exists bookings_email_idx on public.bookings (lower(email));
create index if not exists bookings_user_idx on public.bookings (user_id);

alter table public.bookings enable row level security;

-- Signed-in users can read their own bookings (by account, or by the email they booked with).
-- Inserts and updates only happen on the server with the secret key, which bypasses RLS.
drop policy if exists "Users read own bookings" on public.bookings;
create policy "Users read own bookings" on public.bookings
  for select to authenticated
  using (user_id = (select auth.uid()) or lower(email) = lower((select auth.jwt() ->> 'email')));

create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null,
  item text not null, -- menu item slug, or 'germany'
  country text check (country in ('us', 'uk')),
  unique (email, item)
);

-- No policies: the waitlist is written and read only on the server.
alter table public.waitlist enable row level security;
