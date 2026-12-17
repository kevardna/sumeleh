import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { calculateSumelehScore } from '../src/lib/sumeleh-score';

// Muat .env.local jika ada
function loadEnvFile(filename: string) {
  const fullPath = path.resolve(process.cwd(), filename);
  if (!fs.existsSync(fullPath)) return;
  const content = fs.readFileSync(fullPath, 'utf-8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvFile('.env.local');
loadEnvFile('.env');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    'Error: NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi di .env.local'
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function ensureAuthUser(email: string, password: string, displayName: string) {
  const { data: listData } = await supabase.auth.admin.listUsers({ perPage: 1000 });
  const existing = listData?.users.find((u) => u.email === email);
  if (existing) return existing.id;

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { display_name: displayName },
  });
  if (error || !data.user) {
    throw new Error(`Gagal membuat user ${email}: ${error?.message}`);
  }
  return data.user.id;
}

function isoDateDaysAgo(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

async function main() {
  console.log('Memulai seed data Sumeleh...');

  // 1. Institusi Demo
  const { data: existingInst } = await supabase
    .from('institutions')
    .select('*')
    .eq('invite_code', 'UDN-2026')
    .maybeSingle();

  let institutionId = existingInst?.id;
  if (!institutionId) {
    const { data: newInst, error } = await supabase
      .from('institutions')
      .insert({
        name: 'Universitas Demo Nusantara',
        type: 'kampus',
        invite_code: 'UDN-2026',
        alert_threshold: 25,
      })
      .select('*')
      .single();
    if (error) throw error;
    institutionId = newInst.id;
  }

  // 2. 3 Kelompok
  const groupNames = [
    'Fakultas Teknik',
    'Fakultas Psikologi & Sosial',
    'Divisi Operasional Kampus',
  ];
  const groupIds: Record<string, string> = {};

  for (const name of groupNames) {
    const { data: existingGrp } = await supabase
      .from('groups')
      .select('*')
      .eq('institution_id', institutionId)
      .eq('name', name)
      .maybeSingle();

    if (existingGrp) {
      groupIds[name] = existingGrp.id;
    } else {
      const { data: newGrp, error } = await supabase
        .from('groups')
        .insert({ institution_id: institutionId, name })
        .select('*')
        .single();
      if (error) throw error;
      groupIds[name] = newGrp.id;
    }
  }

  // 3. Akun Admin
  const adminId = await ensureAuthUser(
    'admin@sumeleh.demo',
    'SumelehAdmin123!',
    'Pengelola UDN'
  );
  await supabase.from('profiles').upsert({
    id: adminId,
    role: 'admin',
    mode: 'makarya',
    display_name: 'Pengelola UDN',
    email: 'admin@sumeleh.demo',
    institution_id: institutionId,
    is_active: true,
    consent_at: new Date().toISOString(),
  });

  // 4. 2 Akun User Utama + 40 User Simulasi
  const demoUsers: Array<{
    email: string;
    password: string;
    name: string;
    mode: 'sinau' | 'makarya';
    groupName: string;
    stressBias: number;
  }> = [
    {
      email: 'sinau@sumeleh.demo',
      password: 'SumelehUser123!',
      name: 'Raka (Mahasiswa)',
      mode: 'sinau',
      groupName: 'Fakultas Teknik',
      stressBias: 0.4,
    },
    {
      email: 'makarya@sumeleh.demo',
      password: 'SumelehUser123!',
      name: 'Sari (Staf)',
      mode: 'makarya',
      groupName: 'Divisi Operasional Kampus',
      stressBias: 0.2,
    },
  ];

  for (let i = 1; i <= 40; i++) {
    const num = String(i).padStart(2, '0');
    const isTeknik = i <= 14;
    const isPsikologi = i > 14 && i <= 28;
    const groupName = isTeknik
      ? 'Fakultas Teknik'
      : isPsikologi
      ? 'Fakultas Psikologi & Sosial'
      : 'Divisi Operasional Kampus';
    const mode = isTeknik || isPsikologi ? 'sinau' : 'makarya';
    // Fakultas Teknik dibuat punya beban lebih tinggi agar peringatan kolektif >25% aktif
    const stressBias = isTeknik ? 0.65 : isPsikologi ? 0.25 : 0.35;

    demoUsers.push({
      email: `sim${num}@sumeleh.demo`,
      password: 'SumelehUser123!',
      name: `Responden ${num}`,
      mode,
      groupName,
      stressBias,
    });
  }

  for (const u of demoUsers) {
    const uid = await ensureAuthUser(u.email, u.password, u.name);
    await supabase.from('profiles').upsert({
      id: uid,
      role: 'user',
      mode: u.mode,
      display_name: u.name,
      email: u.email,
      institution_id: institutionId,
      group_id: groupIds[u.groupName],
      is_active: true,
      consent_at: new Date(Date.now() - 28 * 86400000).toISOString(),
    });

    // Check-in 4 minggu (setiap 2 hari sekali -> 14 titik per user)
    const checkinRows = [];
    for (let day = 27; day >= 0; day -= 2) {
      const date = isoDateDaysAgo(day);
      // Simulasi tren membaik sedikit di minggu ke-4 dibanding minggu ke-1
      const weekProgress = (27 - day) / 27;
      const loadFactor = Math.max(0.1, u.stressBias - weekProgress * 0.12);

      const mood = Math.min(5, Math.max(1, Math.round(5 - loadFactor * 3.5)));
      const sleepHours = Number((8 - loadFactor * 3.2).toFixed(1));
      const screenHours = Number((2.5 + loadFactor * 5).toFixed(1));
      const workloadValue =
        u.mode === 'sinau'
          ? Math.round(1 + loadFactor * 7)
          : Math.round(4 + loadFactor * 20);

      const calc = calculateSumelehScore({
        mode: u.mode,
        workloadValue,
        sleepHours,
        mood,
        screenHours,
      });

      checkinRows.push({
        user_id: uid,
        date,
        mood,
        sleep_hours: sleepHours,
        screen_hours: screenHours,
        workload_value: workloadValue,
        score: calc.score,
        level: calc.level,
      });
    }

    await supabase
      .from('checkins')
      .upsert(checkinRows, { onConflict: 'user_id,date' });

    // 2 hasil PSS-10 (28 hari lalu vs hari ini)
    const { data: existingPss } = await supabase
      .from('pss_results')
      .select('id')
      .eq('user_id', uid);

    if (!existingPss || existingPss.length === 0) {
      const beforeScore = Math.round(16 + u.stressBias * 14);
      const afterScore = Math.max(8, beforeScore - 5);
      await supabase.from('pss_results').insert([
        {
          user_id: uid,
          answers: [2, 3, 3, 2, 2, 2, 2, 2, 2, 3],
          total_score: beforeScore,
          taken_at: new Date(Date.now() - 26 * 86400000).toISOString(),
        },
        {
          user_id: uid,
          answers: [1, 2, 2, 3, 3, 1, 3, 3, 1, 2],
          total_score: afterScore,
          taken_at: new Date(Date.now() - 1 * 86400000).toISOString(),
        },
      ]);
    }
  }

  // 5. Direktori Bantuan & Konten
  const { data: existingHelp } = await supabase
    .from('help_directory')
    .select('id')
    .eq('institution_id', institutionId);

  if (!existingHelp || existingHelp.length === 0) {
    await supabase.from('help_directory').insert([
      {
        institution_id: institutionId,
        name: 'Unit Layanan Konseling & BK UDN',
        type: 'Konselor Kampus',
        contact: '0274-555-019 / konseling@udn.ac.id',
        hours: 'Senin–Jumat, 08.00–16.00 WIB',
      },
      {
        institution_id: institutionId,
        name: 'Program Dukungan Staf (EAP UDN)',
        type: 'EAP Kantor',
        contact: '0811-2233-4455 (WhatsApp)',
        hours: 'Senin–Sabtu, 09.00–18.00 WIB',
      },
    ]);
  }

  const { data: existingContent } = await supabase
    .from('content_items')
    .select('id')
    .eq('institution_id', institutionId);

  if (!existingContent || existingContent.length === 0) {
    await supabase.from('content_items').insert([
      {
        institution_id: institutionId,
        kind: 'tip',
        mode: 'sinau',
        title: 'Teknik Pecah Tugas Besar',
        body: 'Bagi satu tugas besar menjadi blok 25 menit. Selesaikan satu blok dulu tanpa memikirkan hasil akhir.',
      },
      {
        institution_id: institutionId,
        kind: 'tip',
        mode: 'makarya',
        title: 'Transisi Sehat Setelah Jam Kerja',
        body: 'Matikan notifikasi grup kerja setelah pukul 18.00 dan lakukan peregangan ringan selama 5 menit.',
      },
    ]);
  }

  console.log('Seed data Sumeleh selesai!');
  console.log('Kredensial Demo:');
  console.log('  Admin       : admin@sumeleh.demo / SumelehAdmin123!');
  console.log('  User Sinau  : sinau@sumeleh.demo / SumelehUser123!');
  console.log('  User Makarya: makarya@sumeleh.demo / SumelehUser123!');
  console.log('  Kode Institusi: UDN-2026');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
