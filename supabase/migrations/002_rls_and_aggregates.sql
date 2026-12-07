-- Sumeleh RLS Policies & Security Definer Aggregate Functions (k-Anonymity >= 5)

-- Helper functions untuk RLS (menghindari infinite recursion pada profiles)
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.current_user_institution()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select institution_id from public.profiles where id = auth.uid();
$$;

-- Aktifkan RLS di semua tabel
alter table public.institutions enable row level security;
alter table public.groups enable row level security;
alter table public.profiles enable row level security;
alter table public.checkins enable row level security;
alter table public.pss_results enable row level security;
alter table public.recovery_plans enable row level security;
alter table public.recovery_steps_done enable row level security;
alter table public.help_directory enable row level security;
alter table public.content_items enable row level security;
alter table public.audit_logs enable row level security;
alter table public.consent_shares enable row level security;
alter table public.help_click_events enable row level security;
alter table public.alert_actions enable row level security;

-- PROFILES
create policy "User baca profil sendiri"
  on public.profiles for select
  using (auth.uid() = id);

create policy "User buat profil sendiri"
  on public.profiles for insert
  with check (auth.uid() = id and role = 'user');

create policy "User ubah profil sendiri"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = public.current_user_role());

create policy "Admin baca daftar akun institusinya (tanpa data kesehatan)"
  on public.profiles for select
  using (
    public.current_user_role() = 'admin'
    and institution_id is not null
    and institution_id = public.current_user_institution()
  );

create policy "Admin kelola status/kelompok akun di institusinya"
  on public.profiles for update
  using (
    public.current_user_role() = 'admin'
    and institution_id is not null
    and institution_id = public.current_user_institution()
    and role = 'user'
  )
  with check (
    public.current_user_role() = 'admin'
    and institution_id = public.current_user_institution()
    and role = 'user'
  );

-- INSTITUTIONS
create policy "User terautentikasi dapat melihat institusi"
  on public.institutions for select
  using (auth.uid() is not null);

create policy "Admin ubah pengaturan institusinya"
  on public.institutions for update
  using (
    public.current_user_role() = 'admin'
    and id = public.current_user_institution()
  );

-- GROUPS
create policy "User terautentikasi dapat melihat kelompok"
  on public.groups for select
  using (auth.uid() is not null);

create policy "Admin kelola kelompok institusinya"
  on public.groups for all
  using (
    public.current_user_role() = 'admin'
    and institution_id = public.current_user_institution()
  )
  with check (
    public.current_user_role() = 'admin'
    and institution_id = public.current_user_institution()
  );

-- CHECKINS: KETAT HANYA MILIK USER (Admin TIDAK BOLEH membaca sama sekali)
create policy "User kelola checkins sendiri"
  on public.checkins for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- PSS_RESULTS: KETAT HANYA MILIK USER (Admin TIDAK BOLEH membaca sama sekali)
create policy "User kelola pss_results sendiri"
  on public.pss_results for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- RECOVERY_PLANS & RECOVERY_STEPS_DONE: HANYA MILIK USER
create policy "User kelola recovery_plans sendiri"
  on public.recovery_plans for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "User kelola recovery_steps_done sendiri"
  on public.recovery_steps_done for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- CONSENT_SHARES: HANYA MILIK USER
create policy "User kelola consent_shares sendiri"
  on public.consent_shares for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- HELP_DIRECTORY
create policy "Baca direktori bantuan global atau institusi sendiri"
  on public.help_directory for select
  using (
    auth.uid() is not null
    and (institution_id is null or institution_id = public.current_user_institution())
  );

create policy "Admin kelola direktori bantuan institusinya"
  on public.help_directory for all
  using (
    public.current_user_role() = 'admin'
    and institution_id = public.current_user_institution()
  )
  with check (
    public.current_user_role() = 'admin'
    and institution_id = public.current_user_institution()
  );

-- CONTENT_ITEMS
create policy "Baca konten global atau institusi sendiri"
  on public.content_items for select
  using (
    auth.uid() is not null
    and (institution_id is null or institution_id = public.current_user_institution())
  );

create policy "Admin kelola konten institusinya"
  on public.content_items for all
  using (
    public.current_user_role() = 'admin'
    and institution_id = public.current_user_institution()
  )
  with check (
    public.current_user_role() = 'admin'
    and institution_id = public.current_user_institution()
  );

-- AUDIT_LOGS
create policy "Admin baca dan catat audit log institusinya"
  on public.audit_logs for select
  using (
    public.current_user_role() = 'admin'
    and institution_id = public.current_user_institution()
  );

create policy "Admin tambah audit log"
  on public.audit_logs for insert
  with check (
    public.current_user_role() = 'admin'
    and admin_id = auth.uid()
    and institution_id = public.current_user_institution()
  );

-- HELP_CLICK_EVENTS (Anonim, tanpa user_id)
create policy "User catat klik bantuan anonim"
  on public.help_click_events for insert
  with check (auth.uid() is not null);

-- ALERT_ACTIONS
create policy "Admin kelola tindak lanjut peringatan institusinya"
  on public.alert_actions for all
  using (
    public.current_user_role() = 'admin'
    and institution_id = public.current_user_institution()
  )
  with check (
    public.current_user_role() = 'admin'
    and admin_id = auth.uid()
    and institution_id = public.current_user_institution()
  );

-- ============================================================================
-- FUNGSI AGREGAT ANONIM (SECURITY DEFINER + k-anonymity >= 5)
-- ============================================================================

-- 1. Ringkasan Institusi (7 hari terakhir & total pengguna aktif)
create or replace function public.get_institution_overview(p_institution_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
  v_inst uuid;
  v_active_users int;
  v_unique_respondents int;
  v_total_checkins int;
  v_avg_score numeric;
  v_green_pct numeric;
  v_yellow_pct numeric;
  v_red_pct numeric;
begin
  select role, institution_id into v_role, v_inst
  from public.profiles where id = auth.uid();

  if v_role is distinct from 'admin' or v_inst is distinct from p_institution_id then
    raise exception 'Akses ditolak: hanya admin institusi terkait yang diizinkan.';
  end if;

  select count(*) into v_active_users
  from public.profiles
  where institution_id = p_institution_id and role = 'user' and is_active = true;

  select
    count(distinct c.user_id),
    count(*),
    round(avg(c.score)::numeric, 1),
    round((count(*) filter (where c.level = 'hijau')::numeric / nullif(count(*), 0)) * 100, 1),
    round((count(*) filter (where c.level = 'kuning')::numeric / nullif(count(*), 0)) * 100, 1),
    round((count(*) filter (where c.level = 'merah')::numeric / nullif(count(*), 0)) * 100, 1)
  into
    v_unique_respondents,
    v_total_checkins,
    v_avg_score,
    v_green_pct,
    v_yellow_pct,
    v_red_pct
  from public.checkins c
  join public.profiles p on p.id = c.user_id
  where p.institution_id = p_institution_id
    and p.role = 'user'
    and p.is_active = true
    and c.date >= current_date - interval '7 days';

  if coalesce(v_unique_respondents, 0) < 5 then
    return jsonb_build_object(
      'active_users', v_active_users,
      'unique_respondents', coalesce(v_unique_respondents, 0),
      'sufficient_data', false,
      'message', 'Data belum cukup untuk ditampilkan',
      'avg_score', null,
      'green_pct', null,
      'yellow_pct', null,
      'red_pct', null
    );
  end if;

  return jsonb_build_object(
    'active_users', v_active_users,
    'unique_respondents', v_unique_respondents,
    'sufficient_data', true,
    'message', null,
    'avg_score', v_avg_score,
    'green_pct', v_green_pct,
    'yellow_pct', v_yellow_pct,
    'red_pct', v_red_pct
  );
end;
$$;

-- 2. Agregat Per Kelompok (k-anonymity >= 5 per kelompok)
create or replace function public.get_group_aggregates(p_institution_id uuid)
returns table (
  group_id uuid,
  group_name text,
  unique_users int,
  sufficient_data boolean,
  message text,
  avg_score numeric,
  green_pct numeric,
  yellow_pct numeric,
  red_pct numeric
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
  v_inst uuid;
begin
  select role, institution_id into v_role, v_inst
  from public.profiles where id = auth.uid();

  if v_role is distinct from 'admin' or v_inst is distinct from p_institution_id then
    raise exception 'Akses ditolak: hanya admin institusi terkait yang diizinkan.';
  end if;

  return query
  with group_stats as (
    select
      g.id as gid,
      g.name as gname,
      count(distinct c.user_id)::int as u_count,
      round(avg(c.score)::numeric, 1) as s_avg,
      round((count(c.id) filter (where c.level = 'hijau')::numeric / nullif(count(c.id), 0)) * 100, 1) as g_pct,
      round((count(c.id) filter (where c.level = 'kuning')::numeric / nullif(count(c.id), 0)) * 100, 1) as y_pct,
      round((count(c.id) filter (where c.level = 'merah')::numeric / nullif(count(c.id), 0)) * 100, 1) as r_pct
    from public.groups g
    left join public.profiles p on p.group_id = g.id and p.role = 'user' and p.is_active = true
    left join public.checkins c on c.user_id = p.id and c.date >= current_date - interval '7 days'
    where g.institution_id = p_institution_id
    group by g.id, g.name
  )
  select
    gs.gid,
    gs.gname,
    gs.u_count,
    (gs.u_count >= 5),
    case when gs.u_count >= 5 then null else 'Data belum cukup untuk ditampilkan' end,
    case when gs.u_count >= 5 then gs.s_avg else null end,
    case when gs.u_count >= 5 then gs.g_pct else null end,
    case when gs.u_count >= 5 then gs.y_pct else null end,
    case when gs.u_count >= 5 then gs.r_pct else null end
  from group_stats gs
  order by gs.gname;
end;
$$;

-- 3. Tren Mingguan Institusi (4 minggu terakhir, k-anonymity >= 5 per minggu)
create or replace function public.get_institution_weekly_trends(p_institution_id uuid, p_weeks int default 4)
returns table (
  week_label text,
  week_start date,
  unique_users int,
  sufficient_data boolean,
  avg_score numeric,
  red_pct numeric
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
  v_inst uuid;
begin
  select role, institution_id into v_role, v_inst
  from public.profiles where id = auth.uid();

  if v_role is distinct from 'admin' or v_inst is distinct from p_institution_id then
    raise exception 'Akses ditolak: hanya admin institusi terkait yang diizinkan.';
  end if;

  return query
  with weeks as (
    select generate_series(
      date_trunc('week', current_date)::date - ((p_weeks - 1) * 7),
      date_trunc('week', current_date)::date,
      interval '7 days'
    )::date as w_start
  ),
  weekly_stats as (
    select
      w.w_start,
      count(distinct c.user_id)::int as u_count,
      round(avg(c.score)::numeric, 1) as s_avg,
      round((count(c.id) filter (where c.level = 'merah')::numeric / nullif(count(c.id), 0)) * 100, 1) as r_pct
    from weeks w
    left join public.checkins c
      on c.date >= w.w_start and c.date < w.w_start + 7
    left join public.profiles p
      on p.id = c.user_id and p.institution_id = p_institution_id and p.role = 'user'
    where p.id is not null or c.id is null
    group by w.w_start
  )
  select
    to_char(ws.w_start, 'DD Mon') as week_label,
    ws.w_start,
    ws.u_count,
    (ws.u_count >= 5),
    case when ws.u_count >= 5 then ws.s_avg else null end,
    case when ws.u_count >= 5 then ws.r_pct else null end
  from weekly_stats ws
  order by ws.w_start asc;
end;
$$;

-- 4. Laporan Dampak PSS-10 Sebelum vs Sesudah & Metrik Intervensi (k-anonymity >= 5)
create or replace function public.get_pss_impact_aggregates(p_institution_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
  v_inst uuid;
  v_paired_users int;
  v_before_avg numeric;
  v_after_avg numeric;
  v_alert_actions_count int;
  v_help_clicks_count int;
begin
  select role, institution_id into v_role, v_inst
  from public.profiles where id = auth.uid();

  if v_role is distinct from 'admin' or v_inst is distinct from p_institution_id then
    raise exception 'Akses ditolak: hanya admin institusi terkait yang diizinkan.';
  end if;

  select count(*) into v_alert_actions_count
  from public.alert_actions
  where institution_id = p_institution_id;

  select count(*) into v_help_clicks_count
  from public.help_click_events
  where institution_id = p_institution_id;

  with user_pss as (
    select
      pr.user_id,
      (array_agg(pr.total_score order by pr.taken_at asc))[1] as first_score,
      (array_agg(pr.total_score order by pr.taken_at desc))[1] as last_score,
      count(*) as cnt
    from public.pss_results pr
    join public.profiles p on p.id = pr.user_id
    where p.institution_id = p_institution_id and p.role = 'user'
    group by pr.user_id
    having count(*) >= 2
  )
  select
    count(*)::int,
    round(avg(first_score)::numeric, 1),
    round(avg(last_score)::numeric, 1)
  into v_paired_users, v_before_avg, v_after_avg
  from user_pss;

  if coalesce(v_paired_users, 0) < 5 then
    return jsonb_build_object(
      'sufficient_data', false,
      'paired_users', coalesce(v_paired_users, 0),
      'message', 'Data belum cukup untuk ditampilkan',
      'before_avg', null,
      'after_avg', null,
      'alert_actions_count', v_alert_actions_count,
      'help_clicks_count', v_help_clicks_count
    );
  end if;

  return jsonb_build_object(
    'sufficient_data', true,
    'paired_users', v_paired_users,
    'message', null,
    'before_avg', v_before_avg,
    'after_avg', v_after_avg,
    'alert_actions_count', v_alert_actions_count,
    'help_clicks_count', v_help_clicks_count
  );
end;
$$;
