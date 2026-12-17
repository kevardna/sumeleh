import Link from 'next/link';
import { SmilePlus, ListChecks, Wind, ArrowRight, Gamepad2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { calculateSumelehScore, getThresholdMeta } from '@/lib/sumeleh-score';
import { LampuSumeleh } from '@/components/lampu-sumeleh';
import { WeeklyTrendChart } from '@/components/weekly-trend-chart';
import { QuickGuideCard } from '@/components/quick-guide-card';
import type { Checkin, SumelehLevel, UserMode } from '@/types/database';

export default async function UserDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name, mode')
    .eq('id', user!.id)
    .single();

  const mode = (profile?.mode as UserMode) ?? 'sinau';

  const { data: checkinsData } = await supabase
    .from('checkins')
    .select('*')
    .eq('user_id', user!.id)
    .order('date', { ascending: false })
    .limit(7);

  const checkins = (checkinsData as Checkin[]) ?? [];
  const latest = checkins[0] ?? null;

  const scoreDetail = latest
    ? calculateSumelehScore({
        mode,
        workloadValue: Number(latest.workload_value),
        sleepHours: Number(latest.sleep_hours),
        mood: latest.mood,
        screenHours: Number(latest.screen_hours),
      })
    : null;

  const meta = latest ? getThresholdMeta(latest.level as SumelehLevel) : null;

  const todayStr = new Date().toISOString().slice(0, 10);
  const checkedInToday = latest?.date === todayStr;

  const trendPoints = [...checkins]
    .reverse()
    .map((c) => ({
      label: new Date(c.date).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
      }),
      score: c.score,
    }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">
          Halo, {profile?.display_name ?? 'Teman'}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          {mode === 'sinau'
            ? 'Mode Sinau (Pelajar/Mahasiswa) · Bantu pantau tugas, tidur, dan rasa lelahmu.'
            : 'Mode Makarya (Pekerja) · Bantu pantau rapat, lembur, tidur, dan rasa lelahmu.'}
        </p>
      </div>

      {/* Kotak Arah Utama: Supaya pengguna baru langsung tahu harus klik apa dulu */}
      <section className="ios-card border-[var(--accent-indigo)]/25 bg-[var(--accent-indigo)]/[0.06] p-5 sm:p-6">
        {!checkedInToday ? (
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="space-y-1">
              <span className="inline-block rounded-full bg-[var(--accent-indigo)]/15 px-3 py-0.5 text-xs font-semibold text-[var(--accent-indigo)]">
                Mulai dari sini
              </span>
              <h2 className="font-heading text-xl font-bold">
                Kamu belum cek kondisi hari ini
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                Pilih cara paling nyaman di samping untuk melihat warna Lampu Sumeleh-mu
                hari ini (cuma butuh 10–30 detik).
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/app/checkin"
                className="touch-target inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent-indigo)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--accent-indigo-hover)]"
              >
                <SmilePlus className="h-4 w-4" aria-hidden="true" />
                <span>Isi Cek Kondisi (10 Detik)</span>
              </Link>
              <Link
                href="/app/main"
                className="touch-target inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)]"
              >
                <Gamepad2 className="h-4 w-4 text-[var(--accent-indigo)]" aria-hidden="true" />
                <span>Main Pilah Tugas (30 Detik)</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="space-y-1">
              <span className="inline-block rounded-full bg-[#3F8F6B]/15 px-3 py-0.5 text-xs font-semibold text-[#2D6E51] dark:text-[#6EE0AA]">
                Sudah cek kondisi hari ini
              </span>
              <h2 className="font-heading text-xl font-bold">
                {latest.level === 'hijau'
                  ? 'Kondisimu hari ini cukup santai & aman'
                  : latest.level === 'kuning'
                  ? 'Bebanmu mulai terasa padat, yuk ambil jeda'
                  : 'Bebanmu lagi berat, saatnya melambat sejenak'}
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                {latest.level === 'hijau'
                  ? 'Pertahankan jam tidurmu hari ini. Kamu bisa lihat saran ringan di Langkah 3 Hari.'
                  : 'Coba ambil latihan napas 1 menit di Istirahat Sebentar atau ikuti Langkah 3 Hari.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/app/rencana"
                className="touch-target inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent-indigo)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--accent-indigo-hover)]"
              >
                <ListChecks className="h-4 w-4" aria-hidden="true" />
                <span>Buka Langkah 3 Hari</span>
              </Link>
              <Link
                href="/app/jeda"
                className="touch-target inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)]"
              >
                <Wind className="h-4 w-4 text-[#3F8F6B]" aria-hidden="true" />
                <span>Istirahat Sebentar</span>
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Panduan cepat untuk pengguna baru */}
      <QuickGuideCard />

      {/* Lampu Sumeleh & Rincian Faktor */}
      <div className="grid gap-6 lg:grid-cols-5">
        <section className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-2">
          <LampuSumeleh
            score={latest ? latest.score : null}
            level={(latest?.level as SumelehLevel) ?? null}
            label={meta?.label}
            description={meta?.description}
          />
          {latest && (
            <p className="mt-4 text-xs text-[var(--text-muted)]">
              Check-in terakhir:{' '}
              {new Date(latest.date).toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            </p>
          )}
        </section>

        <section className="flex flex-col justify-between rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6 lg:col-span-3">
          <div>
            <h2 className="font-heading text-xl font-semibold">
              Apa yang Bikin Kamu Capek?
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Makin penuh garisnya, makin besar bagian itu memengaruhi rasa lelahmu hari ini.
            </p>

            {scoreDetail ? (
              <div className="mt-5 space-y-4">
                {[
                  {
                    label:
                      mode === 'sinau'
                        ? 'Banyaknya Tugas & Ujian'
                        : 'Banyaknya Rapat & Lembur',
                    pct: Math.round(scoreDetail.factors.workload * 100),
                    pts: scoreDetail.factors.weighted.workload,
                  },
                  {
                    label: 'Kurang Tidur',
                    pct: Math.round(scoreDetail.factors.sleep * 100),
                    pts: scoreDetail.factors.weighted.sleep,
                  },
                  {
                    label: 'Perasaan / Mood Hari Ini',
                    pct: Math.round(scoreDetail.factors.mood * 100),
                    pts: scoreDetail.factors.weighted.mood,
                  },
                  {
                    label: 'Lama Main HP / Layar',
                    pct: Math.round(scoreDetail.factors.screen * 100),
                    pts: scoreDetail.factors.weighted.screen,
                  },
                ].map((item) => (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{item.label}</span>
                      <span className="text-xs text-[var(--text-muted)]">
                        +{item.pts} poin
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent-indigo)] transition-all"
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-dashed border-[var(--border-soft)] bg-[var(--bg-page)] p-6 text-center text-sm text-[var(--text-muted)]">
                Belum ada data hari ini. Klik tombol <strong>Isi Cek Kondisi</strong> di
                atas untuk melihat penyebab rasa lelahmu.
              </div>
            )}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Link
              href="/app/rencana"
              className="touch-target flex items-center justify-between rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-4 py-3 text-sm font-medium transition hover:bg-[var(--bg-subtle)]"
            >
              <span className="flex items-center gap-2">
                <ListChecks className="h-4 w-4 text-[var(--accent-indigo)]" aria-hidden="true" />
                Langkah Istirahat 3 Hari
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
            </Link>
            <Link
              href="/app/jeda"
              className="touch-target flex items-center justify-between rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-4 py-3 text-sm font-medium transition hover:bg-[var(--bg-subtle)]"
            >
              <span className="flex items-center gap-2">
                <Wind className="h-4 w-4 text-[#3F8F6B]" aria-hidden="true" />
                Istirahat Sebentar
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>

      {/* Dasar Perhitungan & Transparansi (Bukan AI & Bukan Diagnosis) */}
      <details className="ios-card group p-5">
        <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-[var(--text-primary)]">
          <span>Bagaimana skor &amp; Lampu Sumeleh dihitung? (Transparan, tanpa AI)</span>
          <span className="text-xs font-medium text-[var(--accent-indigo)] group-open:hidden">
            Lihat dasar standar
          </span>
          <span className="hidden text-xs font-medium text-[var(--accent-indigo)] group-open:inline">
            Tutup
          </span>
        </summary>
        <div className="mt-3 space-y-2 border-t border-[var(--border-soft)] pt-3 text-xs leading-relaxed text-[var(--text-muted)]">
          <p>
            Sumeleh <strong>bukan alat diagnosis medis</strong> dan{' '}
            <strong>tidak menggunakan AI</strong> untuk menebak kondisi Anda.
            Seluruh indikator menggunakan perhitungan terbuka:
          </p>
          <ul className="list-disc space-y-1 pl-4">
            <li>
              <strong>Lampu Sumeleh (0–100):</strong> gabungan bobot terbuka —
              Beban aktivitas 40% ({mode === 'sinau' ? 'deadline tugas/ujian' : 'jam rapat & lembur'}),
              Jam tidur 25% (mengacu anjuran tidur 7–8 jam Kemenkes/WHO), Mood 25%, dan Layar 10%.
            </li>
            <li>
              <strong>Evaluasi 2 Mingguan (PSS-10):</strong> menggunakan kuesioner
              standar psikologi <em>Perceived Stress Scale</em> (Cohen dkk.) dengan rentang baku
              0–13 (ringan), 14–26 (sedang), dan 27–40 (tinggi).
            </li>
            <li>
              <strong>Rujukan Kompeten:</strong> jika beban tinggi, Sumeleh mengarahkan ke
              konselor kampus/BK, EAP kantor, dan layanan resmi <strong>Kemenkes RI 119 ext. 8</strong>.
            </li>
          </ul>
        </div>
      </details>

      {/* Tren 7 Hari */}
      <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-heading text-xl font-semibold">Tren 7 Hari Terakhir</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Skor lebih rendah berarti ritme semakin tenang (sumeleh).
            </p>
          </div>
          <Link
            href="/app/riwayat"
            className="text-xs font-semibold text-[var(--accent-indigo)] hover:underline"
          >
            Lihat semua riwayat
          </Link>
        </div>
        <WeeklyTrendChart data={trendPoints} />
      </section>
    </div>
  );
}
