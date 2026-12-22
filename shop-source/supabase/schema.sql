-- Clouds Farm shared database. Paste this whole file into Supabase > SQL Editor and press Run (once).
-- The whole shop (customers, wallets, orders, products, photos) is kept as one JSON document.
-- Nobody can read or write it from the browser: only the "api" Edge Function (using the service role) can.

create table if not exists public.cf_state (
  id         int primary key,
  doc        jsonb       not null,
  version    bigint      not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.cf_state enable row level security;          -- on, with NO policies = closed to the public
revoke all on public.cf_state from anon, authenticated;

-- Safe write: saves only if nobody else saved in the meantime (expected = the version we read; 0 = first save).
create or replace function public.cf_cas(expected bigint, newdoc jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare v bigint;
begin
  if expected = 0 then
    insert into public.cf_state (id, doc, version) values (1, newdoc, 1) on conflict (id) do nothing returning version into v;
    return v;
  end if;
  update public.cf_state set doc = newdoc, version = version + 1, updated_at = now()
   where id = 1 and version = expected returning version into v;
  return v;
end $$;

revoke all on function public.cf_cas(bigint, jsonb) from public, anon, authenticated;
grant execute on function public.cf_cas(bigint, jsonb) to service_role;
