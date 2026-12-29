-- DeepDive: what your own Supabase project needs. Run it once, in the SQL Editor. It can
-- be run again; nothing is removed.

create table if not exists public.deepdive_log (
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('dive', 'group', 'animal', 'sighting', 'profile', 'photo')),
  id text not null check (char_length(id) between 1 and 160),
  data jsonb not null default '{}'::jsonb check (octet_length(data::text) <= case when kind = 'photo' then 400000 else 100000 end),
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (owner_id, kind, id)
);

-- A table from before there were photos: make room for them.
alter table public.deepdive_log
  drop constraint if exists deepdive_log_kind_check,
  drop constraint if exists deepdive_log_data_check,
  drop constraint if exists deepdive_log_check,
  add constraint deepdive_log_kind_check check (kind in ('dive', 'group', 'animal', 'sighting', 'profile', 'photo')),
  add constraint deepdive_log_data_check check (octet_length(data::text) <= case when kind = 'photo' then 400000 else 100000 end);

-- Every account reaches only its own rows.
alter table public.deepdive_log enable row level security;
revoke all on public.deepdive_log from anon, authenticated;
grant select, insert, update, delete on public.deepdive_log to authenticated;
drop policy if exists "DeepDive own rows" on public.deepdive_log;
create policy "DeepDive own rows" on public.deepdive_log for all to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
