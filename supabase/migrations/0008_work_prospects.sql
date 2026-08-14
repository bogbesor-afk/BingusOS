-- BingusOS: prospect/lead tracker for the Work tab's Pipeline page.
-- Run this once in the Supabase SQL Editor for this project.

create table if not exists prospects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_name text not null,
  contact_method text,
  status text not null default 'to_contact' check (status in ('to_contact', 'contacted', 'responded', 'yes', 'no')),
  notes text,
  contacted_at date,
  created_at timestamptz not null default now()
);

alter table prospects enable row level security;

create policy "Users manage their own prospects" on prospects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
