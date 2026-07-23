-- BingusOS: add long-term goals, and let tasks optionally link to a goal
-- Run this once in the Supabase SQL Editor for this project.

create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  target_date date,
  status text not null default 'active' check (status in ('active', 'done')),
  created_at timestamptz not null default now()
);

alter table tasks add column if not exists goal_id uuid references goals(id) on delete set null;

alter table goals enable row level security;

create policy "Users manage their own goals" on goals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
