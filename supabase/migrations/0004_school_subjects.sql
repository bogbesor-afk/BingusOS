-- BingusOS: 6 editable subject boxes for CollegeBingus (replaces the
-- weekly progress bars). Run this once in the Supabase SQL Editor.

create table if not exists school_subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  slot integer not null check (slot between 1 and 6),
  name text not null default '',
  focus_note text,
  created_at timestamptz not null default now(),
  unique (user_id, slot)
);

alter table school_subjects enable row level security;

create policy "Users manage their own school subjects" on school_subjects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
