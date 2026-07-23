-- BingusOS: per-user app settings (accent color, custom AI instructions
-- global and per School/Life/Work category). Run this once in the
-- Supabase SQL Editor.

create table if not exists user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  accent_color text not null default 'pink' check (accent_color in ('pink', 'green', 'blue', 'orange')),
  global_instructions text,
  school_instructions text,
  life_instructions text,
  work_instructions text,
  updated_at timestamptz not null default now()
);

alter table user_settings enable row level security;

create policy "Users manage their own settings" on user_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
