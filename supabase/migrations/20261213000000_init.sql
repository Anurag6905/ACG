-- Bookings, waitlists and task progress for Apna Counsellor Global.
-- The site only uses the publishable key: row-level security decides what each visitor can do.
-- Run in the Supabase SQL editor, or with `supabase db push`.

-- Bookings ------------------------------------------------------------------
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete set null,
  email text not null check (char_length(email) between 3 and 254 and position('@' in email) > 1),
  name text not null check (char_length(name) between 2 and 120),
  role text not null check (role in ('student', 'parent')),
  student_name text check (char_length(student_name) <= 120),
  under_18 boolean not null default false,
  parent_email text check (char_length(parent_email) <= 254),
  country text not null check (country in ('us', 'uk')),
  start_year text not null check (char_length(start_year) <= 40),
  needs text[] not null default '{}' check (cardinality(needs) <= 12),
  starts_at timestamptz not null,
  time_zone text not null check (char_length(time_zone) <= 64),
  partner_offers boolean not null default false,
  cal_booking_uid text unique,
  meeting_url text,
  demo boolean not null default false,
  status text not null default 'booked' check (status in ('booked', 'cancelled', 'completed'))
);

create index if not exists bookings_email_idx on public.bookings (lower(email));
create index if not exists bookings_user_idx on public.bookings (user_id);

alter table public.bookings enable row level security;

-- Anyone can book (the API validates first). A signed-in user can only attach their own account.
drop policy if exists "Anyone can create a booking" on public.bookings;
create policy "Anyone can create a booking" on public.bookings
  for insert to anon, authenticated
  with check (status = 'booked' and starts_at > now() and (user_id is null or user_id = (select auth.uid())));

-- Signed-in users read their own bookings (by account, or by the email they booked with).
drop policy if exists "Users read own bookings" on public.bookings;
create policy "Users read own bookings" on public.bookings
  for select to authenticated
  using (user_id = (select auth.uid()) or lower(email) = lower((select auth.jwt() ->> 'email')));

-- After sign-in, link bookings made earlier with the same (verified) email to the account.
create or replace function public.claim_bookings()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.bookings
  set user_id = auth.uid()
  where user_id is null
    and auth.uid() is not null
    and lower(email) = lower(auth.jwt() ->> 'email');
$$;
revoke all on function public.claim_bookings() from public, anon;
grant execute on function public.claim_bookings() to authenticated;

-- Waitlist ------------------------------------------------------------------
create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null check (char_length(email) between 3 and 254 and position('@' in email) > 1),
  item text not null check (char_length(item) <= 60), -- menu item slug, or 'germany'
  country text check (country in ('us', 'uk')),
  unique (email, item)
);

alter table public.waitlist enable row level security;

-- Insert only: nobody can read the list through the API.
drop policy if exists "Anyone can join a waitlist" on public.waitlist;
create policy "Anyone can join a waitlist" on public.waitlist
  for insert to anon, authenticated
  with check (item ~ '^[a-z0-9-]+$');

-- Task progress (signed-in users) ------------------------------------------
create table if not exists public.task_progress (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  task text not null check (char_length(task) <= 200),
  done boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (user_id, task)
);

alter table public.task_progress enable row level security;

drop policy if exists "Users manage own tasks" on public.task_progress;
create policy "Users manage own tasks" on public.task_progress
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
