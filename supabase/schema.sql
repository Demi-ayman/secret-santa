-- Run this entire file once in Supabase: SQL Editor > New query > Run.
-- Change the INSERT list if you edit lib/names.ts BEFORE the first draw.

create table if not exists public.participants (
  name text primary key,
  created_at timestamptz not null default now()
);

create table if not exists public.draws (
  giver text primary key references public.participants(name) on delete restrict,
  receiver text not null unique references public.participants(name) on delete restrict,
  created_at timestamptz not null default now(),
  constraint draws_no_self_draw check (giver <> receiver)
);

insert into public.participants (name) values
  ('Martina Anwar'), ('Martina Mikhail'), ('Mariz Romany'), ('Mariam Osama'),
  ('Mirna Osama'), ('Demiana Ayman'), ('Madona Ashraf'), ('Nancy Maged')
on conflict (name) do nothing;

-- Tests whether all remaining givers can still be matched to unused receivers.
-- There are only eight players, so this small recursive backtracking check is fast.
create or replace function public.has_valid_completion(remaining_givers text[], available_receivers text[])
returns boolean language plpgsql stable set search_path = public as $$
declare
  next_giver text;
  candidate text;
begin
  if coalesce(array_length(remaining_givers, 1), 0) = 0 then return true; end if;
  next_giver := remaining_givers[1];
  foreach candidate in array available_receivers loop
    if candidate <> next_giver and public.has_valid_completion(
      remaining_givers[2:array_length(remaining_givers, 1)],
      array_remove(available_receivers, candidate)
    ) then return true; end if;
  end loop;
  return false;
end;
$$;

-- This RPC serializes every draw with a transaction-level advisory lock.
-- It returns an existing result for repeat calls, so duplicate taps are safe.
create or replace function public.draw_secret_santa(giver_name text)
returns text language plpgsql security definer set search_path = public as $$
declare
  chosen_receiver text;
  candidate text;
  remaining_givers text[];
  available_receivers text[];
begin
  perform pg_advisory_xact_lock(hashtext('secret-santa-2026'));

  if not exists (select 1 from public.participants where name = giver_name) then
    raise exception 'Unknown participant';
  end if;

  select receiver into chosen_receiver from public.draws where giver = giver_name;
  if found then return chosen_receiver; end if;

  select coalesce(array_agg(name order by name), '{}'::text[]) into remaining_givers
  from public.participants p
  where not exists (select 1 from public.draws d where d.giver = p.name)
    and p.name <> giver_name;

  select coalesce(array_agg(name order by random()), '{}'::text[]) into available_receivers
  from public.participants p
  where not exists (select 1 from public.draws d where d.receiver = p.name);

  -- Try random candidates, but accept only one that leaves a full valid matching.
  foreach candidate in array available_receivers loop
    if candidate <> giver_name and public.has_valid_completion(
      remaining_givers, array_remove(available_receivers, candidate)
    ) then
      chosen_receiver := candidate;
      exit;
    end if;
  end loop;
  if chosen_receiver is null then raise exception 'No valid draw remains'; end if;

  insert into public.draws (giver, receiver) values (giver_name, chosen_receiver);
  return chosen_receiver;
end;
$$;

-- Browser users have no table access and cannot call the RPC directly.
-- The Next.js server uses the service-role key, which bypasses RLS.
alter table public.participants enable row level security;
alter table public.draws enable row level security;
revoke all on table public.participants, public.draws from anon, authenticated;
revoke all on function public.draw_secret_santa(text) from public, anon, authenticated;
revoke all on function public.has_valid_completion(text[], text[]) from public, anon, authenticated;
grant usage on schema public to service_role;
-- service_role is used only by the Next.js server's Secret key. It bypasses RLS,
-- but Postgres still requires explicit object-level grants.
grant select, insert, update, delete on table public.participants, public.draws to service_role;
grant execute on function public.draw_secret_santa(text) to service_role;

-- Refresh Supabase's REST schema cache immediately after creating the tables.
notify pgrst, 'reload schema';

-- ADMIN RESET: run this any time you want a completely new game.
-- delete from public.draws;
