import Link from 'next/link';
import { SmilePlus, ListChecks, Wind, ArrowRight, Gamepad2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { calculateSumelehScore, getThresholdMeta } from '@/lib/sumeleh-score';
import { LampuSumeleh } from '@/components/lampu-sumeleh';
import { WeeklyTrendChart } from '@/components/weekly-trend-chart';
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
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold sm:text-3xl">
            Ringkasan Hari Ini
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {mode === 'sinau'
              ? 'Mode Sinau · Memantau deadline tugas, tidur, mood, dan waktu layar.'
              : 'Mode Makarya · Memantau rapat & lembur, tidur, mood, dan waktu layar.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/app/main"
            className="touch-target inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] shadow-sm transition hover:bg-[var(--bg-subtle)]"
          >
            <Gamepad2 className="h-4 w-4 text-[var(--accent-indigo)]" aria-hidden="true" />
            <span>Main Tata Beban</span>
          </Link>
          <Link
            href="/app/checkin"
            className="touch-target inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent-indigo)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--accent-indigo-hover)]"
          >
            <SmilePlus className="h-4 w-4" aria-hidden="true" />
            <span>Cek Rasa 10 Detik</span>
          </Link>
        </div>
      </div>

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
              Rincian Faktor Beban
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Kontribusi tiap faktor terhadap skor bebanmu (0–100).
            </p>

            {scoreDetail ? (
              <div className="mt-5 space-y-4">
                {[
                  {
                    label:
                      mode === 'sinau'
                        ? 'Beban Tugas & Ujian (40%)'
                        : 'Jam Rapat & Lembur (40%)',
                    pct: Math.round(scoreDetail.factors.workload * 100),
                    pts: scoreDetail.factors.weighted.workload,
                  },
                  {
                    label: 'Kualitas / Jam Tidur (25%)',
                    pct: Math.round(scoreDetail.factors.sleep * 100),
                    pts: scoreDetail.factors.weighted.sleep,
                  },
                  {
                    label: 'Suasana Hati / Mood (25%)',
                    pct: Math.round(scoreDetail.factors.mood * 100),
                    pts: scoreDetail.factors.weighted.mood,
                  },
                  {
                    label: 'Layar Non-Kerja/Belajar (10%)',
                    pct: Math.round(scoreDetail.factors.screen * 100),
                    pts: scoreDetail.factors.weighted.screen,
                  },
                ].map((item) => (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{item.label}</span>
                      <span className="text-xs text-[var(--text-muted)]">
                        +{item.pts} poin beban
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
                Belum ada data check-in. Isi Cek Rasa 10 Detik untuk melihat
                rincian faktor bebanmu.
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
                Rencana Pulih 3 Hari
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
            </Link>
            <Link
              href="/app/jeda"
              className="touch-target flex items-center justify-between rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-4 py-3 text-sm font-medium transition hover:bg-[var(--bg-subtle)]"
            >
              <span className="flex items-center gap-2">
                <Wind className="h-4 w-4 text-[#3F8F6B]" aria-hidden="true" />
                Jeda Cerdas
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>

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
