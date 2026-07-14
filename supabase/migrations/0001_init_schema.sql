-- BingusOS M2: core tables (projects, notes, tasks, chats, chat_messages)
-- Run this once in the Supabase SQL Editor for this project.

create extension if not exists "pgcrypto";

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  title text,
  content text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  title text not null,
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'done')),
  due_date date,
  created_at timestamptz not null default now()
);

create table if not exists chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists chat_messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references chats(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

-- Row Level Security: every table only shows/accepts rows that belong
-- to the signed-in user, even though the client uses the public anon key.

alter table projects enable row level security;
alter table notes enable row level security;
alter table tasks enable row level security;
alter table chats enable row level security;
alter table chat_messages enable row level security;

create policy "Users manage their own projects" on projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage their own notes" on notes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage their own tasks" on tasks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage their own chats" on chats
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage messages in their own chats" on chat_messages
  for all using (
    exists (
      select 1 from chats
      where chats.id = chat_messages.chat_id
      and chats.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from chats
      where chats.id = chat_messages.chat_id
      and chats.user_id = auth.uid()
    )
  );
