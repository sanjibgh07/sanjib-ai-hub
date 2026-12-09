-- Vedic Samay persistence schema for Supabase/Postgres.
create extension if not exists pgcrypto;

create table if not exists public.birth_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  date_of_birth date not null,
  time_of_birth time not null,
  gender text,
  place_name text not null,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  time_zone text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.life_events (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.birth_profiles(id) on delete cascade,
  event_type text not null,
  event_date date not null,
  confidence text not null check (confidence in ('verified', 'approximate')),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.charts (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.birth_profiles(id) on delete cascade,
  ayanamsa text not null check (ayanamsa in ('lahiri', 'kp', 'raman')),
  calculation_version text not null,
  chart jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.credit_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  balance integer not null default 7 check (balance >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('grant', 'purchase', 'consume')),
  units integer not null,
  reason text not null,
  idempotency_key text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  profile_id uuid references public.birth_profiles(id) on delete set null,
  title text not null,
  format text not null check (format in ('html', 'pdf')),
  content text,
  storage_path text,
  created_at timestamptz not null default now()
);

create table if not exists public.consultations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  profile_id uuid references public.birth_profiles(id) on delete set null,
  question text not null,
  chart_context jsonb not null,
  answer text,
  provider text,
  created_at timestamptz not null default now()
);

alter table public.birth_profiles enable row level security;
alter table public.life_events enable row level security;
alter table public.charts enable row level security;
alter table public.credit_accounts enable row level security;
alter table public.credit_transactions enable row level security;
alter table public.reports enable row level security;
alter table public.consultations enable row level security;

create policy "users own birth profiles" on public.birth_profiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users own life events" on public.life_events for all using (exists (select 1 from public.birth_profiles p where p.id = profile_id and p.user_id = auth.uid())) with check (exists (select 1 from public.birth_profiles p where p.id = profile_id and p.user_id = auth.uid()));
create policy "users own charts" on public.charts for all using (exists (select 1 from public.birth_profiles p where p.id = profile_id and p.user_id = auth.uid())) with check (exists (select 1 from public.birth_profiles p where p.id = profile_id and p.user_id = auth.uid()));
create policy "users own credit account" on public.credit_accounts for select using (auth.uid() = user_id);
create policy "users own credit transactions" on public.credit_transactions for select using (auth.uid() = user_id);
create policy "users own reports" on public.reports for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users own consultations" on public.consultations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
