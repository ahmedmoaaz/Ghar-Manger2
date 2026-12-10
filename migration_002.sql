-- Ghar Manager: Phase 3. Paste into Supabase > SQL Editor > Run (after schema.sql).
-- Safe to run more than once.

alter table public.bills    add column if not exists description text check (char_length(description) <= 200);
alter table public.expenses add column if not exists description text;

-- Monthly budget per home; the app subtracts paid + pending bills from it.
alter table public.households add column if not exists monthly_budget numeric(12,2) not null default 0 check (monthly_budget >= 0);
