-- BingusOS: fixed School/Life/Work categories (replacing user-created
-- projects) and manually-added link shortcuts for CollegeBingus.
-- Run this once in the Supabase SQL Editor for this project.

alter table projects add column if not exists category text check (category in ('school', 'life', 'work'));

create table if not exists link_shortcuts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (category in ('school', 'life', 'work')),
  label text not null,
  url text not null,
  image_url text,
  created_at timestamptz not null default now()
);

alter table link_shortcuts enable row level security;

create policy "Users manage their own link shortcuts" on link_shortcuts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
