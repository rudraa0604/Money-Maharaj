-- Money Maharaj: initial schema. Run in Supabase SQL editor (or as a migration).
-- Rule: every table has Row Level Security. Browser (anon) gets NO direct access.
-- The server (service role key, never in browser) writes leads, messages, sessions, events.

create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'staff' check (role in ('admin','staff')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  wa_id text not null unique check (wa_id ~ '^[0-9]{8,15}$'),
  name text,
  language text not null default 'hi' check (language in ('hi','en')),
  consent_at timestamptz,
  opted_out boolean not null default false,
  created_at timestamptz not null default now(),
  last_message_at timestamptz
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.contacts(id) on delete cascade,
  service text not null check (service in ('share-market','mutual-funds','gold-silver','health-insurance','life-insurance','general-insurance','csc-services','sahara-refund','other')),
  intent text not null default 'know_more' check (intent in ('know_more','ready_to_start','call_back')),
  name text,
  city text,
  preferred_time text check (preferred_time in ('morning','afternoon','evening')),
  note text check (length(note) <= 500),
  status text not null default 'new' check (status in ('new','contacted','in_progress','converted','closed')),
  assigned_to uuid references public.profiles(id) on delete set null,
  source text not null default 'whatsapp',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  first_contacted_at timestamptz
);
create index leads_status_idx on public.leads(status, created_at desc);
create index leads_service_idx on public.leads(service);
create index leads_contact_idx on public.leads(contact_id);

create table public.lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  author uuid not null references public.profiles(id),
  note text not null check (length(note) <= 1000),
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.contacts(id) on delete cascade,
  wa_message_id text unique,            -- Meta message id: used to ignore duplicate webhooks
  direction text not null check (direction in ('in','out')),
  msg_type text not null default 'text',
  body text,                            -- already redacted (PAN, Aadhaar, card numbers) before saving
  created_at timestamptz not null default now()
);
create index messages_contact_idx on public.messages(contact_id, created_at desc);

create table public.bot_sessions (
  contact_id uuid primary key references public.contacts(id) on delete cascade,
  state text not null default 'start',
  data jsonb not null default '{}'::jsonb,
  invalid_count int not null default 0,
  updated_at timestamptz not null default now()
);

create table public.events (
  id bigint generated always as identity primary key,
  event_type text not null check (event_type in ('page_view','whatsapp_click')),
  path text not null check (length(path) <= 200),
  service text,
  locale text check (locale in ('hi','en')),
  visitor_hash text not null,           -- sha256(ip + user agent + daily salt). No IP, no cookie stored.
  created_at timestamptz not null default now()
);
create index events_created_idx on public.events(created_at desc, event_type);

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor uuid,
  action text not null,
  entity text not null,
  entity_id text,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- updated_at trigger
create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger leads_updated before update on public.leads
  for each row execute function public.set_updated_at();

-- role helpers
create or replace function public.is_staff() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_active)
$$;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_active and p.role = 'admin')
$$;

-- lock everything down
alter table public.profiles     enable row level security;
alter table public.contacts     enable row level security;
alter table public.leads        enable row level security;
alter table public.lead_notes   enable row level security;
alter table public.messages     enable row level security;
alter table public.bot_sessions enable row level security;
alter table public.events       enable row level security;
alter table public.audit_log    enable row level security;
revoke all on all tables in schema public from anon;

-- policies (staff = active profile; admin = active profile with role admin)
create policy profiles_select on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy profiles_admin_write on public.profiles for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy contacts_select on public.contacts for select to authenticated using (public.is_staff());
create policy contacts_delete on public.contacts for delete to authenticated using (public.is_admin());

create policy leads_select on public.leads for select to authenticated using (public.is_staff());
create policy leads_update on public.leads for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy leads_delete on public.leads for delete to authenticated using (public.is_admin());

create policy notes_select on public.lead_notes for select to authenticated using (public.is_staff());
create policy notes_insert on public.lead_notes for insert to authenticated with check (public.is_staff() and author = auth.uid());

create policy messages_select on public.messages for select to authenticated using (public.is_staff());
create policy events_select on public.events for select to authenticated using (public.is_staff());
create policy audit_select on public.audit_log for select to authenticated using (public.is_admin());
-- bot_sessions: no policy on purpose (only the server with the service role key can use it)

-- data retention (run daily with pg_cron: enable the pg_cron extension in Supabase first)
create or replace function public.purge_old_data() returns void language sql security definer set search_path = public as $$
  delete from public.messages where created_at < now() - interval '12 months';
  delete from public.events where created_at < now() - interval '18 months';
$$;
revoke execute on function public.purge_old_data() from public, anon, authenticated;
-- select cron.schedule('purge-old-data', '0 21 * * *', 'select public.purge_old_data()');

-- After creating the first user in Supabase Auth, make them admin:
-- insert into public.profiles (id, full_name, role) values ('<auth-user-uuid>', 'Owner', 'admin');
