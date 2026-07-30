-- ==========================================================================
-- PataKazi — Supabase schema
-- Run this once in Supabase Dashboard → SQL Editor → New query → Run.
-- Safe to re-run: drops existing objects first.
-- ==========================================================================

-- ---------- clean slate ----------
drop table if exists applications cascade;
drop table if exists jobs cascade;
drop table if exists profiles cascade;

-- ---------- profiles ----------
-- One row per user, linked 1:1 to Supabase's built-in auth.users table.
-- auth.users stores email + hashed password; profiles stores everything else.
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  role text not null check (role in ('seeker','employer','admin')),
  phone text,
  location text,
  education text,
  experience text,
  skills text[] default '{}',
  bio text,
  company text,
  company_description text,
  company_size text,
  created_at timestamptz default now()
);

-- ---------- jobs ----------
create table jobs (
  id bigint generated always as identity primary key,
  employer_id uuid references profiles(id) on delete set null,
  title text not null,
  company text not null,
  location text not null,
  salary text,
  type text default 'Full-time',
  required_skills text[] default '{}',
  description text not null,
  posted date default current_date,
  status text default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz default now()
);

-- ---------- applications ----------
create table applications (
  id bigint generated always as identity primary key,
  job_id bigint references jobs(id) on delete cascade,
  seeker_id uuid references profiles(id) on delete cascade,
  status text default 'Pending' check (status in ('Pending','Reviewed','Shortlisted','Rejected','Hired')),
  applied_at date default current_date,
  cover_letter text,
  unique (job_id, seeker_id) -- a seeker can only apply once per job
);

-- ==========================================================================
-- Row Level Security
-- ==========================================================================
alter table profiles enable row level security;
alter table jobs enable row level security;
alter table applications enable row level security;

-- Helper: is the logged-in user an admin?
create or replace function is_admin()
returns boolean language sql security definer stable as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------- profiles policies ----------
create policy "Anyone signed in can read profiles"
  on profiles for select using (auth.role() = 'authenticated');

create policy "Users can insert their own profile"
  on profiles for insert with check (auth.uid() = id);

create policy "Users can update their own profile"
  on profiles for update using (auth.uid() = id);

-- ---------- jobs policies ----------
create policy "Anyone can read approved jobs"
  on jobs for select using (status = 'approved');

create policy "Employers can read their own jobs regardless of status"
  on jobs for select using (auth.uid() = employer_id);

create policy "Admins can read all jobs"
  on jobs for select using (is_admin());

create policy "Employers can insert their own jobs"
  on jobs for insert with check (auth.uid() = employer_id);

create policy "Employers can update their own jobs"
  on jobs for update using (auth.uid() = employer_id);

create policy "Admins can update any job (approve/reject)"
  on jobs for update using (is_admin());

create policy "Employers can delete their own jobs"
  on jobs for delete using (auth.uid() = employer_id);

-- ---------- applications policies ----------
create policy "Seekers can read their own applications"
  on applications for select using (auth.uid() = seeker_id);

create policy "Employers can read applications for their own jobs"
  on applications for select using (
    exists (select 1 from jobs where jobs.id = applications.job_id and jobs.employer_id = auth.uid())
  );

create policy "Admins can read all applications"
  on applications for select using (is_admin());

create policy "Seekers can apply to jobs"
  on applications for insert with check (auth.uid() = seeker_id);

create policy "Employers can update status of applications to their jobs"
  on applications for update using (
    exists (select 1 from jobs where jobs.id = applications.job_id and jobs.employer_id = auth.uid())
  );

-- ==========================================================================
-- Optional: sample seed data (run AFTER you've created a few real accounts
-- through the register.html form, so you have real auth.users/profiles IDs
-- to reference). Uncomment and fill in real UUIDs from the profiles table
-- if you want seeded jobs tied to a real employer account, e.g.:
--
-- insert into jobs (employer_id, title, company, location, salary, type, required_skills, description, status)
-- values ('<employer-profile-uuid>', 'Junior Web Developer', 'M-Kazi Labs', 'Nairobi',
--         'KSh 120,000 - 180,000', 'Full-time', array['HTML','CSS','JavaScript'],
--         'Build modern landing pages and dashboards for SMEs.', 'approved');
-- ==========================================================================
