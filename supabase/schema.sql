-- ============================================================
-- LabPilot – complete Supabase setup (safe to run more than once)
-- Supabase dashboard → SQL Editor → New query → paste → Run
-- ============================================================

-- 1) RECORDS: one row per lab record, owned by one user ----------
create table if not exists public.records (
  id         text primary key check (char_length(id) between 1 and 64),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data       jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 2000000),
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists records_user_updated_idx on public.records (user_id, updated_at desc);

-- 2) PROFILES: name + avatar, auto-created on signup -------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url   text,
  created_at   timestamptz not null default now()
);

-- 3) Triggers ----------------------------------------------------
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists records_set_updated_at on public.records;
create trigger records_set_updated_at before update on public.records
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
          new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;
  return new;
end $$;
revoke all on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4) ROW LEVEL SECURITY: every user sees only their own rows -----
alter table public.records  enable row level security;
alter table public.profiles enable row level security;

drop policy if exists "records_select_own" on public.records;
drop policy if exists "records_insert_own" on public.records;
drop policy if exists "records_update_own" on public.records;
drop policy if exists "records_delete_own" on public.records;
create policy "records_select_own" on public.records for select to authenticated using (user_id = auth.uid());
create policy "records_insert_own" on public.records for insert to authenticated with check (user_id = auth.uid());
create policy "records_update_own" on public.records for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "records_delete_own" on public.records for delete to authenticated using (user_id = auth.uid());

drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select to authenticated using (id = auth.uid());
create policy "profiles_update_own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- 5) PRIVILEGES: signed-out visitors get nothing -----------------
revoke all on public.records, public.profiles from anon;
grant select, insert, update, delete on public.records  to authenticated;
grant select, update                 on public.profiles to authenticated;

-- 6) Back-fill profiles for users who signed up before this ran --
insert into public.profiles (id, display_name, avatar_url)
select u.id, coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', split_part(u.email,'@',1)), u.raw_user_meta_data->>'avatar_url'
from auth.users u on conflict (id) do nothing;
