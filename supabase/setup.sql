-- Atlenza Calls: database setup
-- Run this once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Already applied to the Atlenza Supabase project. Admin: see bottom of file.

-- 1. Who may log in ---------------------------------------------------------
create table if not exists public.approved_emails (
  email      text primary key check (email = lower(email)),
  is_admin   boolean not null default false,
  added_at   timestamptz not null default now(),
  added_by   text
);

create or replace function public.is_approved() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.approved_emails
                 where email = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.approved_emails
                 where email = lower(coalesce(auth.jwt() ->> 'email', '')) and is_admin);
$$;

-- Block sign-up for any email that is not on the list (no account is even created).
create or replace function public.only_approved_signup() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.approved_emails where email = lower(new.email)) then
    raise exception 'Email not approved for Atlenza Calls';
  end if;
  return new;
end $$;

drop trigger if exists only_approved_signup on auth.users;
create trigger only_approved_signup before insert on auth.users
  for each row execute function public.only_approved_signup();

-- 2. Companies / leads ------------------------------------------------------
create table if not exists public.leads (
  id               bigint generated always as identity primary key,
  priority         text,
  name             text not null,
  company          text,
  phone            text,
  email            text,
  location         text,
  signed_up        date,
  last_active      text,
  what_they_do     text,
  activity         text,
  tender_to_mention text,
  more_tenders     text,
  likely_pain      text,
  script           text,
  offer            text,
  language_notes   text,
  status           text not null default 'Not called',
  call_date        date,
  follow_up_at     timestamptz,
  result           text,
  objection        text,
  next_step        text,
  owner            text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  updated_by       text
);

create or replace function public.touch_lead() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  new.updated_by := lower(auth.jwt() ->> 'email');
  return new;
end $$;

drop trigger if exists touch_lead on public.leads;
create trigger touch_lead before insert or update on public.leads
  for each row execute function public.touch_lead();

-- 3. Call notes (history per company) ---------------------------------------
create table if not exists public.lead_notes (
  id          bigint generated always as identity primary key,
  lead_id     bigint not null references public.leads(id) on delete cascade,
  body        text not null,
  created_by  text default lower(auth.jwt() ->> 'email'),
  created_at  timestamptz not null default now()
);
create index if not exists lead_notes_lead_idx on public.lead_notes(lead_id);

-- 4. Row level security: only approved emails can see or change anything ---
alter table public.approved_emails enable row level security;
alter table public.leads          enable row level security;
alter table public.lead_notes     enable row level security;

drop policy if exists "read own or admin"  on public.approved_emails;
drop policy if exists "admin manages"      on public.approved_emails;
create policy "read own or admin" on public.approved_emails for select to authenticated
  using (email = lower(auth.jwt() ->> 'email') or public.is_admin());
create policy "admin manages" on public.approved_emails for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "approved read"   on public.leads;
drop policy if exists "approved insert" on public.leads;
drop policy if exists "approved update" on public.leads;
drop policy if exists "admin delete"    on public.leads;
create policy "approved read"   on public.leads for select to authenticated using (public.is_approved());
create policy "approved insert" on public.leads for insert to authenticated with check (public.is_approved());
create policy "approved update" on public.leads for update to authenticated using (public.is_approved()) with check (public.is_approved());
create policy "admin delete"    on public.leads for delete to authenticated using (public.is_admin());

drop policy if exists "approved read notes"  on public.lead_notes;
drop policy if exists "approved add notes"   on public.lead_notes;
drop policy if exists "admin delete notes"   on public.lead_notes;
create policy "approved read notes" on public.lead_notes for select to authenticated using (public.is_approved());
create policy "approved add notes"  on public.lead_notes for insert to authenticated with check (public.is_approved());
create policy "admin delete notes"  on public.lead_notes for delete to authenticated using (public.is_admin());

-- 5. You, as the first admin ------------------------------------------------
insert into public.approved_emails (email, is_admin, added_by)
values (lower('avijeetgupta02@gmail.com'), true, 'setup')
on conflict (email) do update set is_admin = true;

-- 6. Keep helper functions out of the public API ----------------------------
revoke execute on function public.is_admin(), public.is_approved() from public, anon;
grant execute on function public.is_admin(), public.is_approved() to authenticated;
revoke execute on function public.only_approved_signup() from public, anon, authenticated;

-- 7. Roles: viewer (read), editor (read + edit), admin (+ manage access, delete)
alter table public.approved_emails add column if not exists role text not null default 'viewer'
  check (role in ('viewer','editor','admin'));
update public.approved_emails set role = 'admin' where is_admin;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.approved_emails
                 where email = lower(coalesce(auth.jwt() ->> 'email', '')) and role = 'admin');
$$;
create or replace function public.can_edit() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.approved_emails
                 where email = lower(coalesce(auth.jwt() ->> 'email', '')) and role in ('editor','admin'));
$$;
revoke execute on function public.can_edit() from public, anon;
grant execute on function public.can_edit() to authenticated;

drop policy if exists "approved insert" on public.leads;
drop policy if exists "approved update" on public.leads;
drop policy if exists "editors insert" on public.leads;
drop policy if exists "editors update" on public.leads;
create policy "editors insert" on public.leads for insert to authenticated with check (public.can_edit());
create policy "editors update" on public.leads for update to authenticated using (public.can_edit()) with check (public.can_edit());
drop policy if exists "approved add notes" on public.lead_notes;
drop policy if exists "editors add notes" on public.lead_notes;
create policy "editors add notes" on public.lead_notes for insert to authenticated with check (public.can_edit());

alter table public.approved_emails drop column if exists is_admin;

create or replace function public.keep_one_admin() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (tg_op = 'DELETE' and old.role = 'admin') or (tg_op = 'UPDATE' and old.role = 'admin' and new.role <> 'admin') then
    if (select count(*) from public.approved_emails where role = 'admin' and email <> old.email) = 0 then
      raise exception 'At least one admin is required';
    end if;
  end if;
  return coalesce(new, old);
end $$;
revoke execute on function public.keep_one_admin() from public, anon, authenticated;
drop trigger if exists keep_one_admin on public.approved_emails;
create trigger keep_one_admin before update or delete on public.approved_emails
  for each row execute function public.keep_one_admin();

-- 8. Interaction history and master-data fields: see migration "interactions_and_master_fields"
--    (applied directly to the project on 9 Dec 2026: interactions table, apply_interaction trigger,
--     sector/source columns, team list readable by approved users).

-- 9. Structured Atlenza usage (act_* columns, plan) and demo plans (demo_at, demo_by, demo_goal,
--    demo_items table): see migration "atlenza_usage_and_demo_plans", applied 9 Dec 2026.

-- 10. Web research: website, web_summary, web_sources, tender_fit, tender_keywords, research_note,
--     researched_at, research_status columns; edge function supabase/functions/research-company.

-- 11. Demo setup per company (Demo plan tab)
-- alter table public.leads add column if not exists demo_services text, add column if not exists demo_keywords text, add column if not exists demo_bid_as text, add column if not exists demo_focus text;

-- 12. Daily copy to AWS (see aws/README.md). Run after the aws-sync secrets are set.
-- create extension if not exists pg_cron;
-- create extension if not exists pg_net;
-- select vault.create_secret('<SYNC_TOKEN>', 'aws_sync_token');
-- select cron.schedule('atlenza-aws-snapshot', '30 20 * * *',  -- 20:30 UTC = 02:00 IST
--   $$ select net.http_post(
--        url := 'https://edovuibexhghxgigirpi.supabase.co/functions/v1/aws-sync',
--        headers := jsonb_build_object('content-type','application/json',
--          'x-sync-token', (select decrypted_secret from vault.decrypted_secrets where name = 'aws_sync_token')),
--        body := '{"mode":"snapshot"}'::jsonb,
--        timeout_milliseconds := 60000) $$);
