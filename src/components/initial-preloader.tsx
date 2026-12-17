'use client';

import { useEffect, useRef, useState } from 'react';
import { LOADING_CONFIG } from '@/config/loading-config';

type PreloaderPhase = 'loading' | 'fading' | 'done';

const INITIAL_MESSAGES = [
  'Menyiapkan ruang tenang...',
  'Menyelaraskan ritme hari ini...',
  'Sebentar lagi siap...',
];

/**
 * Penanda tingkat modul agar preloader awal hanya tampil saat pertama kali
 * halaman dimuat atau di-refresh, dan tidak muncul lagi selama navigasi SPA.
 */
let hasCompletedInitialLoad = false;

export function InitialPreloader() {
  const [phase, setPhase] = useState<PreloaderPhase>(() =>
    hasCompletedInitialLoad ? 'done' : 'loading'
  );
  const [progress, setProgress] = useState<number>(6);
  const [messageIndex, setMessageIndex] = useState<number>(0);
  const fadeTriggeredRef = useRef(false);

  useEffect(() => {
    if (hasCompletedInitialLoad) {
      return;
    }

    fadeTriggeredRef.current = false;
    const html = document.documentElement;
    const previousOverflow = html.style.overflow;
    html.style.overflow = 'hidden';

    const mountedAt = performance.now();
    const targetDuration = LOADING_CONFIG.initial.minDurationMs;
    let fadeOutTimer: number | undefined;
    let finishTimer: number | undefined;
    let rafId: number | undefined;

    const tickProgress = (now: number) => {
      if (fadeTriggeredRef.current) return;
      const elapsed = now - mountedAt;
      const ratio = Math.min(1, elapsed / targetDuration);
      // Kurva ease-out halus menuju 98% sebelum aset selesai penuh
      const eased = 1 - Math.pow(1 - ratio, 2.2);
      const nextPercent = Math.min(98, Math.max(6, Math.round(eased * 98)));
      setProgress(nextPercent);

      if (ratio < 0.36) {
        setMessageIndex(0);
      } else if (ratio < 0.72) {
        setMessageIndex(1);
      } else {
        setMessageIndex(2);
      }

      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tickProgress);
      }
    };

    rafId = window.requestAnimationFrame(tickProgress);

    const triggerFadeOut = () => {
      if (fadeTriggeredRef.current) return;
      fadeTriggeredRef.current = true;

      if (rafId !== undefined) window.cancelAnimationFrame(rafId);
      setProgress(100);

      // Kembalikan scroll segera saat animasi menghilang dimulai
      html.style.overflow = previousOverflow;
      setPhase('fading');

      finishTimer = window.setTimeout(() => {
        hasCompletedInitialLoad = true;
        setPhase('done');
      }, LOADING_CONFIG.initial.fadeOutMs);
    };

    const scheduleAfterMinDuration = () => {
      const elapsed = performance.now() - mountedAt;
      const remaining = Math.max(0, targetDuration - elapsed);
      fadeOutTimer = window.setTimeout(triggerFadeOut, remaining);
    };

    const waitForAssets = async () => {
      if (document.readyState !== 'complete') {
        await new Promise<void>((resolve) => {
          window.addEventListener('load', () => resolve(), { once: true });
        });
      }

      if (document.fonts?.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // Abaikan jika API fonts gagal, tetap lanjutkan
        }
      }

      scheduleAfterMinDuration();
    };

    void waitForAssets();

    // Batas waktu aman (anti-stuck) jika ada aset atau event load yang tertunda
    const fallbackTimer = window.setTimeout(
      triggerFadeOut,
      LOADING_CONFIG.initial.fallbackTimeoutMs
    );

    return () => {
      html.style.overflow = previousOverflow;
      if (rafId !== undefined) window.cancelAnimationFrame(rafId);
      window.clearTimeout(fallbackTimer);
      if (fadeOutTimer !== undefined) window.clearTimeout(fadeOutTimer);
      if (finishTimer !== undefined) window.clearTimeout(finishTimer);
    };
  }, []);

  if (phase === 'done') {
    return null;
  }

  const isFading = phase === 'fading';

  return (
    <div
      role={isFading ? undefined : 'status'}
      aria-live={isFading ? undefined : 'polite'}
      aria-label={isFading ? undefined : 'Memuat halaman Sumeleh'}
      aria-hidden={isFading}
      style={{ transitionDuration: `${LOADING_CONFIG.initial.fadeOutMs}ms` }}
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[var(--bg-page)] px-6 transition-all ease-out select-none ${
        isFading
          ? 'pointer-events-none scale-[1.02] opacity-0'
          : 'scale-100 opacity-100'
      }`}
    >
      {/* Latar cahaya berlapis selaras dengan tema Sumeleh */}
      <div
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 42%, color-mix(in srgb, var(--lamp-hijau) 14%, transparent) 0%, transparent 52%), radial-gradient(circle at 25% 20%, color-mix(in srgb, var(--accent-indigo) 10%, transparent) 0%, transparent 45%)',
        }}
        aria-hidden="true"
      />

      {/* Kartu kaca buram berlapis agar tidak terasa flat */}
      <div className="ios-card ios-glass relative flex w-full max-w-xs flex-col items-center gap-5 px-7 py-8 text-center shadow-[0_20px_50px_rgba(30,36,51,0.08)] ring-1 ring-white/40 dark:shadow-[0_20px_50px_rgba(0,0,0,0.45)] dark:ring-white/10">
        {/* Simbol Lampu Sumeleh dengan riak napas ringan */}
        <div className="relative flex h-16 w-16 items-center justify-center" aria-hidden="true">
          <span className="animate-sumeleh-ring absolute h-12 w-12 rounded-full border border-[var(--lamp-hijau)]/45" />
          <span
            className="animate-sumeleh-ring absolute h-12 w-12 rounded-full border border-[var(--accent-indigo)]/35"
            style={{ animationDelay: '0.8s' }}
          />
          <span className="animate-sumeleh-glow relative h-5 w-5 rounded-full bg-[var(--lamp-hijau)] shadow-[0_0_24px_rgba(63,143,107,0.6)] ring-4 ring-[var(--lamp-hijau)]/20" />
        </div>

        {/* Tipografi merek & status dinamis */}
        <div className="space-y-1.5">
          <p className="font-heading text-2xl font-bold tracking-tight text-[var(--accent-indigo)]">
            Sumeleh
          </p>
          <p className="h-5 text-xs font-medium tracking-wide text-[var(--text-muted)] transition-opacity duration-300">
            {INITIAL_MESSAGES[messageIndex]}
          </p>
        </div>

        {/* Bilah progres halus + persentase */}
        <div className="w-full space-y-2" aria-hidden="true">
          <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-soft)]/70">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--accent-indigo)] to-[var(--lamp-hijau)] transition-[width] duration-150 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-[11px] font-semibold tabular-nums text-[var(--text-muted)]">
            {progress}%
          </p>
        </div>
      </div>
    </div>
  );
}
