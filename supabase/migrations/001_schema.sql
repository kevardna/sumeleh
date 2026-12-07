-- Sumeleh Database Schema (PostgreSQL / Supabase)
-- Jalankan di Supabase SQL Editor secara berurutan: 001_schema.sql lalu 002_rls_and_aggregates.sql

create extension if not exists "pgcrypto";

-- 1. Institutions
create table if not exists public.institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null check (type in ('sekolah', 'kampus', 'perusahaan')),
  invite_code text not null unique,
  alert_threshold int not null default 25 check (alert_threshold between 5 and 95),
  created_at timestamptz not null default now()
);

-- 2. Groups (fakultas / kelas / divisi)
create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

-- 3. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user', 'admin')),
  mode text not null default 'sinau' check (mode in ('sinau', 'makarya')),
  display_name text not null,
  email text,
  institution_id uuid references public.institutions(id) on delete set null,
  group_id uuid references public.groups(id) on delete set null,
  is_active boolean not null default true,
  consent_at timestamptz,
  created_at timestamptz not null default now()
);

-- 4. Check-ins (Hanya milik user; ADMIN tidak memiliki akses)
create table if not exists public.checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  date date not null default current_date,
  mood int not null check (mood between 1 and 5),
  sleep_hours numeric(4,1) not null check (sleep_hours between 0 and 24),
  screen_hours numeric(4,1) not null check (screen_hours between 0 and 24),
  workload_value numeric(5,1) not null check (workload_value >= 0),
  score int not null check (score between 0 and 100),
  level text not null check (level in ('hijau', 'kuning', 'merah')),
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

-- 5. PSS-10 Results (Hanya milik user; ADMIN tidak memiliki akses)
create table if not exists public.pss_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  answers jsonb not null,
  total_score int not null check (total_score between 0 and 40),
  taken_at timestamptz not null default now()
);

-- 6. Recovery Plans & Steps Done
create table if not exists public.recovery_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  level text not null check (level in ('hijau', 'kuning', 'merah')),
  steps jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.recovery_steps_done (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.recovery_plans(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  step_index int not null check (step_index >= 0),
  done_at timestamptz not null default now(),
  unique (plan_id, step_index)
);

-- 7. Help Directory (Layanan Konseling / Rujukan)
create table if not exists public.help_directory (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid references public.institutions(id) on delete cascade,
  name text not null,
  type text not null,
  contact text not null,
  hours text not null,
  created_at timestamptz not null default now()
);

-- 8. Content Items (Tips, Latihan Jeda, Templat Rencana Pulih)
create table if not exists public.content_items (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid references public.institutions(id) on delete cascade,
  kind text not null check (kind in ('tip', 'jeda', 'rencana')),
  title text not null,
  body text not null,
  mode text not null default 'semua' check (mode in ('sinau', 'makarya', 'semua')),
  level text check (level in ('hijau', 'kuning', 'merah')),
  created_at timestamptz not null default now()
);

-- 9. Audit Logs (Aktivitas Admin)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.profiles(id) on delete cascade,
  institution_id uuid references public.institutions(id) on delete cascade,
  action text not null,
  target text not null,
  created_at timestamptz not null default now()
);

-- 10. Consent Shares (Persetujuan berbagi ringkasan ke konselor)
create table if not exists public.consent_shares (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  institution_id uuid references public.institutions(id) on delete set null,
  shared_with text not null,
  scope text not null,
  summary_snapshot jsonb,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz
);

-- 11. Event anonim klik "Bicara dengan seseorang" (tanpa user_id demi privasi)
create table if not exists public.help_click_events (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid references public.institutions(id) on delete cascade,
  clicked_at timestamptz not null default now()
);

-- 12. Tindak lanjut peringatan dini oleh Admin
create table if not exists public.alert_actions (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  group_id uuid references public.groups(id) on delete set null,
  admin_id uuid not null references public.profiles(id) on delete cascade,
  note text not null,
  acted_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_profiles_institution on public.profiles(institution_id);
create index if not exists idx_profiles_group on public.profiles(group_id);
create index if not exists idx_checkins_user_date on public.checkins(user_id, date desc);
create index if not exists idx_pss_user_taken on public.pss_results(user_id, taken_at desc);
create index if not exists idx_audit_institution on public.audit_logs(institution_id, created_at desc);
