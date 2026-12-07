'use client';

import type { SumelehLevel } from '@/config/score-config';

interface LampuSumelehProps {
  score: number | null;
  level: SumelehLevel | null;
  label?: string;
  description?: string;
  size?: 'sm' | 'lg';
}

const LEVEL_STYLES: Record<
  SumelehLevel,
  {
    bg: string;
    ring: string;
    glow: string;
    badgeBg: string;
    badgeText: string;
    title: string;
  }
> = {
  hijau: {
    bg: 'bg-[#3F8F6B]',
    ring: 'ring-[#3F8F6B]/25',
    glow: 'shadow-[0_0_55px_rgba(63,143,107,0.45)]',
    badgeBg: 'bg-[#3F8F6B]/15',
    badgeText: 'text-[#2D6E51] dark:text-[#6EE0AA]',
    title: 'Hijau — Sumeleh',
  },
  kuning: {
    bg: 'bg-[#D9A31C]',
    ring: 'ring-[#D9A31C]/25',
    glow: 'shadow-[0_0_55px_rgba(217,163,28,0.45)]',
    badgeBg: 'bg-[#D9A31C]/15',
    badgeText: 'text-[#946C08] dark:text-[#F5C84C]',
    title: 'Kuning — Mulai Menumpuk',
  },
  merah: {
    bg: 'bg-[#C4503C]',
    ring: 'ring-[#C4503C]/25',
    glow: 'shadow-[0_0_55px_rgba(196,80,60,0.48)]',
    badgeBg: 'bg-[#C4503C]/15',
    badgeText: 'text-[#9E3928] dark:text-[#F28B79]',
    title: 'Merah — Perlu Jeda',
  },
};

export function LampuSumeleh({
  score,
  level,
  label,
  description,
  size = 'lg',
}: LampuSumelehProps) {
  const isLg = size === 'lg';
  const style = level ? LEVEL_STYLES[level] : null;

  return (
    <div
      className="flex flex-col items-center text-center"
      role="status"
      aria-live="polite"
      aria-label={
        score !== null && style
          ? `Lampu Sumeleh: ${style.title}, skor beban ${score} dari 100`
          : 'Lampu Sumeleh belum memiliki data check-in'
      }
    >
      <div
        className={`relative flex items-center justify-center rounded-full ${
          isLg ? 'h-48 w-48 sm:h-56 sm:w-56' : 'h-28 w-28'
        }`}
      >
        {/* Lapisan cahaya luar */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 rounded-full ${
            style
              ? `${style.bg} opacity-20 blur-xl animate-sumeleh-glow`
              : 'bg-[var(--border-soft)] opacity-40'
          }`}
        />

        {/* Lingkaran utama Lampu Sumeleh */}
        <div
          className={`relative flex flex-col items-center justify-center rounded-full ring-8 transition-colors duration-500 ${
            isLg ? 'h-40 w-40 sm:h-48 sm:w-48' : 'h-24 w-24'
          } ${
            style
              ? `${style.bg} ${style.ring} ${style.glow} text-white`
              : 'bg-[var(--bg-subtle)] ring-[var(--border-soft)] text-[var(--text-muted)]'
          }`}
        >
          <span className="text-xs font-medium uppercase tracking-widest opacity-90">
            Skor Beban
          </span>
          <span
            className={`font-heading font-bold leading-none ${
              isLg ? 'mt-1 text-5xl sm:text-6xl' : 'mt-0.5 text-2xl'
            }`}
          >
            {score !== null ? score : '—'}
          </span>
          <span className="mt-1 text-xs opacity-85">dari 100</span>
        </div>
      </div>

      {style ? (
        <div className="mt-4 space-y-1.5">
          <span
            className={`inline-flex items-center rounded-full px-3.5 py-1 text-xs font-semibold ${style.badgeBg} ${style.badgeText}`}
          >
            {label ?? style.title}
          </span>
          {description && (
            <p className="mx-auto max-w-md text-sm text-[var(--text-muted)]">
              {description}
            </p>
          )}
        </div>
      ) : (
        <p className="mt-4 text-sm text-[var(--text-muted)]">
          Belum ada check-in hari ini. Yuk, lakukan Cek Rasa 10 Detik.
        </p>
      )}
    </div>
  );
}
