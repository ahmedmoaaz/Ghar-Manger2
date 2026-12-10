-- Ghar Manager: security fixes. Paste into Supabase > SQL Editor > Run (after migration_002.sql).
-- Safe to run more than once.

-- 1. AI usage limit: 20 questions per user per day, 500 per day for the whole app.
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  used int not null default 0,
  primary key (user_id, day)
);
-- RLS on with no policies: users cannot read or reset their own counter.
alter table public.ai_usage enable row level security;

create or replace function public.use_ai_credit()
returns boolean language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if auth.uid() is null then return false; end if;
  if (select coalesce(sum(used), 0) from public.ai_usage where day = current_date) >= 500 then
    return false;
  end if;
  insert into public.ai_usage (user_id, day, used) values (auth.uid(), current_date, 1)
  on conflict (user_id, day) do update set used = public.ai_usage.used + 1
    where public.ai_usage.used < 20
  returning used into n;
  return n is not null;
end;
$$;
revoke execute on function public.use_ai_credit() from public, anon;
grant execute on function public.use_ai_credit() to authenticated;

-- 2. Text length limits. "not valid" leaves old rows alone and checks new writes.
alter table public.bills drop constraint if exists bills_category_len;
alter table public.bills add constraint bills_category_len check (char_length(category) <= 40) not valid;
alter table public.expenses drop constraint if exists expenses_text_len;
alter table public.expenses add constraint expenses_text_len check (
  char_length(name) between 1 and 40
  and char_length(category) <= 40
  and (description is null or char_length(description) <= 200)
) not valid;
alter table public.households drop constraint if exists households_name_len;
alter table public.households add constraint households_name_len check (char_length(name) <= 60) not valid;

-- 3. Row caps per home, so a script cannot fill the database.
create or replace function public.cap_rows()
returns trigger language plpgsql security definer set search_path = public as $$
declare n int; max_rows int := tg_argv[0]::int;
begin
  execute format('select count(*) from public.%I where household_id = $1', tg_table_name)
    into n using new.household_id;
  if n >= max_rows then
    raise exception 'Limit reached: % entries per home.', max_rows;
  end if;
  return new;
end;
$$;
drop trigger if exists cap_bills on public.bills;
create trigger cap_bills before insert on public.bills
  for each row execute function public.cap_rows('200');
drop trigger if exists cap_expenses on public.expenses;
create trigger cap_expenses before insert on public.expenses
  for each row execute function public.cap_rows('5000');

-- 4. Users may only change a home's name and budget, nothing else.
revoke update on public.households from anon, authenticated;
grant update (name, monthly_budget) on public.households to authenticated;

-- 5. Account deletion (required by the app stores). Deletes only the caller.
-- A home shared with other people is kept for them.
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Not logged in'; end if;
  delete from public.households h
  where exists (select 1 from public.household_members m where m.household_id = h.id and m.user_id = auth.uid())
    and not exists (select 1 from public.household_members m where m.household_id = h.id and m.user_id <> auth.uid());
  delete from auth.users where id = auth.uid();
end;
$$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
