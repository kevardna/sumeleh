'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Gamepad2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { calculateSumelehScore } from '@/lib/sumeleh-score';
import { LampuSumeleh } from '@/components/lampu-sumeleh';
import type { UserMode } from '@/types/database';

const MOODS = [
  { value: 1, emoji: '😫', label: 'Sangat Berat' },
  { value: 2, emoji: '😔', label: 'Lelah' },
  { value: 3, emoji: '😐', label: 'Biasa Saja' },
  { value: 4, emoji: '🙂', label: 'Cukup Tenang' },
  { value: 5, emoji: '😌', label: 'Sumeleh' },
] as const;

function CheckinForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromGame = searchParams.get('from') === 'game';
  const gameState = searchParams.get('state');
  const paramMood = Number(searchParams.get('mood'));
  const initialMood =
    Number.isInteger(paramMood) && paramMood >= 1 && paramMood <= 5
      ? paramMood
      : 3;

  const [mode, setMode] = useState<UserMode>('sinau');
  const [mood, setMood] = useState<number>(initialMood);
  const [sleepHours, setSleepHours] = useState<number>(7);
  const [screenHours, setScreenHours] = useState<number>(3);
  const [workloadValue, setWorkloadValue] = useState<number>(2);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    async function loadMode() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data: profile } = await supabase
        .from('profiles')
        .select('mode')
        .eq('id', user.id)
        .maybeSingle();
      if (profile?.mode) setMode(profile.mode as UserMode);
    }
    loadMode();
  }, []);

  const preview = calculateSumelehScore({
    mode,
    workloadValue,
    sleepHours,
    mood,
    screenHours,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSavedSuccess(false);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push('/masuk');
        return;
      }

      const today = new Date().toISOString().slice(0, 10);

      const { error } = await supabase.from('checkins').upsert(
        {
          user_id: user.id,
          date: today,
          mood,
          sleep_hours: sleepHours,
          screen_hours: screenHours,
          workload_value: workloadValue,
          score: preview.score,
          level: preview.level,
        },
        { onConflict: 'user_id,date' }
      );

      if (error) {
        setErrorMsg('Gagal menyimpan check-in hari ini. Silakan coba lagi.');
        setLoading(false);
        return;
      }

      setSavedSuccess(true);
      setTimeout(() => {
        router.push('/app');
        router.refresh();
      }, 900);
    } catch {
      setErrorMsg('Terjadi kendala saat mengirim check-in.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold sm:text-3xl">
            Cek Rasa 10 Detik
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Tidak ada jawaban benar atau salah—cukup jujur pada kondisimu hari ini.
          </p>
        </div>

        <Link
          href="/app/main"
          className="touch-target inline-flex items-center gap-2 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--accent-indigo)] transition hover:bg-[var(--bg-subtle)]"
        >
          <Gamepad2 className="h-4 w-4" aria-hidden="true" />
          <span>Main Tata Beban 30d</span>
        </Link>
      </div>

      {fromGame && (
        <div
          role="status"
          className="rounded-2xl border border-[var(--accent-indigo)]/30 bg-[var(--accent-indigo)]/10 p-4 text-sm"
        >
          <strong>Terisi otomatis dari Tata Beban</strong>
          {gameState ? ` (${gameState})` : ''}: estimasi suasana hati sudah
          disesuaikan, kamu bebas mengubahnya sebelum menyimpan.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6 lg:col-span-3"
        >
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-[#C4503C]/40 bg-[#C4503C]/10 p-3 text-sm text-[#9E3928] dark:text-[#F28B79]"
            >
              {errorMsg}
            </div>
          )}

          {savedSuccess && (
            <div
              role="status"
              className="rounded-xl border border-[#3F8F6B]/40 bg-[#3F8F6B]/10 p-3 text-sm text-[#2D6E51] dark:text-[#6EE0AA]"
            >
              Cek rasa hari ini tersimpan! Mengarahkan ke Dashboard...
            </div>
          )}

          {/* 1. Mood */}
          <div>
            <span className="mb-2.5 block text-sm font-semibold">
              1. Bagaimana perasaanmu hari ini?
            </span>
            <div className="grid grid-cols-5 gap-2">
              {MOODS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setMood(m.value)}
                  aria-pressed={mood === m.value}
                  className={`touch-target flex flex-col items-center justify-center rounded-xl border p-2.5 text-center transition ${
                    mood === m.value
                      ? 'border-[var(--accent-indigo)] bg-[var(--accent-indigo)]/12 ring-2 ring-[var(--accent-indigo)]/30'
                      : 'border-[var(--border-soft)] bg-[var(--bg-page)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <span className="text-2xl" aria-hidden="true">
                    {m.emoji}
                  </span>
                  <span className="mt-1 text-[11px] font-medium leading-tight">
                    {m.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Jam Tidur */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="sleepHours" className="text-sm font-semibold">
                2. Jam tidur semalam
              </label>
              <span className="text-sm font-semibold text-[var(--accent-indigo)]">
                {sleepHours} jam
              </span>
            </div>
            <input
              id="sleepHours"
              type="range"
              min={0}
              max={12}
              step={0.5}
              value={sleepHours}
              onChange={(e) => setSleepHours(Number(e.target.value))}
              className="w-full accent-[var(--accent-indigo)]"
            />
            <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
              <span>0 jam</span>
              <span>Target 8 jam</span>
              <span>12 jam</span>
            </div>
          </div>

          {/* 3. Jam Layar */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="screenHours" className="text-sm font-semibold">
                3. Jam layar di luar belajar/kerja
              </label>
              <span className="text-sm font-semibold text-[var(--accent-indigo)]">
                {screenHours} jam
              </span>
            </div>
            <input
              id="screenHours"
              type="range"
              min={0}
              max={14}
              step={0.5}
              value={screenHours}
              onChange={(e) => setScreenHours(Number(e.target.value))}
              className="w-full accent-[var(--accent-indigo)]"
            />
            <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
              <span>0 jam</span>
              <span>3 jam (aman)</span>
              <span>14 jam</span>
            </div>
          </div>

          {/* 4. Beban Minggu Ini */}
          <div>
            <label htmlFor="workloadValue" className="mb-1.5 block text-sm font-semibold">
              {mode === 'sinau'
                ? '4. Jumlah deadline tugas & ujian minggu ini'
                : '4. Total jam rapat & jam lembur minggu ini'}
            </label>
            <input
              id="workloadValue"
              type="number"
              min={0}
              max={mode === 'sinau' ? 30 : 80}
              step={mode === 'sinau' ? 1 : 0.5}
              value={workloadValue}
              onChange={(e) => setWorkloadValue(Math.max(0, Number(e.target.value)))}
              className="touch-target w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
            />
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {mode === 'sinau'
                ? 'Acuan padat: 8 atau lebih deadline dalam seminggu.'
                : 'Acuan padat: 25 jam atau lebih rapat + lembur dalam seminggu.'}
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="touch-target w-full rounded-xl bg-[var(--accent-indigo)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-indigo-hover)] disabled:opacity-60"
          >
            {loading ? 'Menyimpan...' : 'Simpan Check-in Hari Ini'}
          </button>
        </form>

        {/* Pratinjau Langsung Lampu Sumeleh */}
        <aside className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6 lg:col-span-2">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
            Pratinjau Lampu Sumeleh
          </p>
          <LampuSumeleh
            score={preview.score}
            level={preview.level}
            label={preview.label}
            description={preview.description}
          />
        </aside>
      </div>
    </div>
  );
}

export default function CheckinPage() {
  return (
    <Suspense fallback={<p className="text-sm text-[var(--text-muted)]">Memuat Cek Rasa...</p>}>
      <CheckinForm />
    </Suspense>
  );
}
