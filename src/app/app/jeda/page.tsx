'use client';

import { useEffect, useState } from 'react';
import { Eye, Pause, Play, RotateCcw } from 'lucide-react';
import { FeatureHint } from '@/components/quick-guide-card';
import { CalmSubTabs } from '@/components/ios-subtabs';

type BreathingMode = '4-7-8' | 'box';

interface Phase {
  label: string;
  seconds: number;
  scale: number;
}

const PATTERNS: Record<BreathingMode, Phase[]> = {
  '4-7-8': [
    { label: 'Tarik napas perlahan', seconds: 4, scale: 1.25 },
    { label: 'Tahan dengan lembut', seconds: 7, scale: 1.25 },
    { label: 'Hembuskan perlahan', seconds: 8, scale: 0.9 },
  ],
  box: [
    { label: 'Tarik napas', seconds: 4, scale: 1.25 },
    { label: 'Tahan', seconds: 4, scale: 1.25 },
    { label: 'Hembuskan', seconds: 4, scale: 0.9 },
    { label: 'Tahan kosong', seconds: 4, scale: 0.9 },
  ],
};

export default function JedaCerdasPage() {
  const [pattern, setPattern] = useState<BreathingMode>('4-7-8');
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(PATTERNS['4-7-8'][0].seconds);

  // Pengingat 20-20-20 (20 menit = 1200 detik)
  const [eyeRunning, setEyeRunning] = useState(false);
  const [eyeSeconds, setEyeSeconds] = useState(20 * 60);
  const [eyeRestAlert, setEyeRestAlert] = useState(false);

  const phases = PATTERNS[pattern];
  const currentPhase = phases[phaseIdx % phases.length];

  useEffect(() => {
    setRunning(false);
    setPhaseIdx(0);
    setSecondsLeft(PATTERNS[pattern][0].seconds);
  }, [pattern]);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        const nextIdx = (phaseIdx + 1) % phases.length;
        setPhaseIdx(nextIdx);
        return phases[nextIdx].seconds;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, phaseIdx, phases]);

  useEffect(() => {
    if (!eyeRunning) return;
    const timer = setInterval(() => {
      setEyeSeconds((prev) => {
        if (prev > 1) return prev - 1;
        setEyeRestAlert(true);
        setEyeRunning(false);
        return 20 * 60;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [eyeRunning]);

  const mins = Math.floor(eyeSeconds / 60);
  const secs = eyeSeconds % 60;

  return (
    <div className="space-y-6">
      <CalmSubTabs />
      <div>
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">
          Istirahat Sebentar
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Lagi penat atau mata lelah? Luangkan 1–2 menit untuk latihan tarik napas
          atau istirahatkan matamu di sini.
        </p>
      </div>

      <FeatureHint text="Gunakan Latihan Napas saat pikiran mulai penuh (ikuti hitungan lingkaran selama 1–2 menit), dan aktifkan Timer 20-20-20 saat belajar/bekerja di depan laptop agar mata tidak cepat lelah." />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Latihan Napas */}
        <section className="flex flex-col items-center rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6 text-center">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPattern('4-7-8')}
              aria-pressed={pattern === '4-7-8'}
              className={`touch-target rounded-xl px-4 py-2 text-xs font-semibold transition ${
                pattern === '4-7-8'
                  ? 'bg-[var(--accent-indigo)] text-white'
                  : 'border border-[var(--border-soft)] bg-[var(--bg-page)]'
              }`}
            >
              Napas 4-7-8
            </button>
            <button
              type="button"
              onClick={() => setPattern('box')}
              aria-pressed={pattern === 'box'}
              className={`touch-target rounded-xl px-4 py-2 text-xs font-semibold transition ${
                pattern === 'box'
                  ? 'bg-[var(--accent-indigo)] text-white'
                  : 'border border-[var(--border-soft)] bg-[var(--bg-page)]'
              }`}
            >
              Box Breathing 4-4-4-4
            </button>
          </div>

          <div className="my-10 flex h-52 w-52 items-center justify-center">
            <div
              className="flex h-36 w-36 flex-col items-center justify-center rounded-full bg-[var(--accent-indigo)]/15 ring-8 ring-[var(--accent-indigo)]/25 transition-transform duration-1000"
              style={{
                transform: running ? `scale(${currentPhase.scale})` : 'scale(1)',
              }}
              aria-live="polite"
            >
              <span className="font-heading text-3xl font-bold text-[var(--accent-indigo)]">
                {secondsLeft}
              </span>
              <span className="mt-1 px-3 text-xs font-medium text-[var(--text-primary)]">
                {running ? currentPhase.label : 'Siap mulai'}
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="touch-target inline-flex items-center gap-2 rounded-xl bg-[var(--accent-indigo)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-indigo-hover)]"
            >
              {running ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>Jeda</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Mulai Napas</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setPhaseIdx(0);
                setSecondsLeft(phases[0].seconds);
              }}
              aria-label="Ulangi latihan napas"
              className="touch-target inline-flex items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* Pengingat 20-20-20 */}
        <section className="flex flex-col justify-between rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
          <div className="space-y-3">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#3F8F6B]/15 text-[#3F8F6B]">
              <Eye className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-heading text-xl font-semibold">
              Aturan Mata 20-20-20
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">
              Setiap <strong>20 menit</strong> menatap layar, alihkan pandangan ke
              objek berjarak sekitar <strong>20 kaki (6 meter)</strong> selama{' '}
              <strong>20 detik</strong> untuk mencegah mata lelah dan tegang.
            </p>
          </div>

          {eyeRestAlert && (
            <div
              role="status"
              className="my-4 rounded-xl border border-[#3F8F6B]/40 bg-[#3F8F6B]/12 p-4 text-sm font-medium text-[#2D6E51] dark:text-[#6EE0AA]"
            >
              Waktunya istirahat mata! Lihat jauh keluar jendela atau ke sudut ruangan
              selama 20 detik.
            </div>
          )}

          <div className="my-6 rounded-xl bg-[var(--bg-page)] p-5 text-center">
            <span className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
              Pengingat Berikutnya
            </span>
            <p className="mt-1 font-heading text-4xl font-bold text-[var(--text-primary)]">
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                setEyeRestAlert(false);
                setEyeRunning((r) => !r);
              }}
              className="touch-target flex-1 rounded-xl bg-[#3F8F6B] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
            >
              {eyeRunning ? 'Hentikan Pengingat' : 'Aktifkan Timer 20 Menit'}
            </button>
            <button
              type="button"
              onClick={() => {
                setEyeRunning(false);
                setEyeRestAlert(false);
                setEyeSeconds(20 * 60);
              }}
              aria-label="Reset timer 20-20-20"
              className="touch-target rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
