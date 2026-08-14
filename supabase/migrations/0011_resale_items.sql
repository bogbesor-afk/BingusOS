-- BingusOS: Work tab pivot - the old business-plan tracker (prospects) is
-- retired in favor of a DHGate-buy / Depop-sell resale inventory tracker.
-- The old `prospects` table is left in place, unused, matching how other
-- retracted features (e.g. `goals`) were handled in this project.
-- Run this once in the Supabase SQL Editor for this project.

create table if not exists resale_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  cost numeric(10, 2) not null default 0,
  listed_price numeric(10, 2),
  sale_price numeric(10, 2),
  fees numeric(10, 2) not null default 0,
  status text not null default 'in_stock' check (status in ('in_stock', 'listed', 'sold')),
  purchase_date date,
  sale_date date,
  notes text,
  created_at timestamptz not null default now()
);

alter table resale_items enable row level security;

create policy "Users manage their own resale items" on resale_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
