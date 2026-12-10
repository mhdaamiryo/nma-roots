-- NMA Roots shared family data
-- Run this entire file once in Supabase > SQL Editor.

create table if not exists public.family_members (
  id text primary key,
  name text not null default '',
  surname text not null default '',
  spouse text not null default '',
  relation text not null default '',
  generation text not null default '',
  parent_id text,
  birth text not null default '',
  death text not null default '',
  location text not null default '',
  bio text not null default '',
  photo text not null default '',
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.family_members enable row level security;

grant select, insert, update, delete on public.family_members to authenticated;

drop policy if exists "Approved family can view members" on public.family_members;
create policy "Approved family can view members"
on public.family_members for select to authenticated
using (
  coalesce(auth.jwt() -> 'app_metadata' ->> 'approved', 'false') = 'true'
  or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
);

drop policy if exists "Admins can insert members" on public.family_members;
create policy "Admins can insert members"
on public.family_members for insert to authenticated
with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin');

drop policy if exists "Admins can update members" on public.family_members;
create policy "Admins can update members"
on public.family_members for update to authenticated
using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')
with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin');

drop policy if exists "Admins can delete members" on public.family_members;
create policy "Admins can delete members"
on public.family_members for delete to authenticated
using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin');

-- Enable Supabase Realtime for live family-tree updates.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'family_members'
  ) then
    alter publication supabase_realtime add table public.family_members;
  end if;
end $$;
