'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { HelpCircle, X, ChevronRight } from 'lucide-react';

const STEPS = [
  {
    num: '1',
    title: 'Cek kondisimu hari ini',
    desc: 'Jawab 4 hal simpel (perasaan, jam tidur, main HP, dan tugas/kerjaan) atau main game pilah kartu 30 detik.',
    href: '/app/checkin',
    cta: 'Isi Cek Kondisi',
  },
  {
    num: '2',
    title: 'Lihat warna lampumu',
    desc: 'Hijau artinya aman, Kuning artinya mulai capek, Merah artinya terlalu berat dan waktunya istirahat.',
    href: '/app/rencana',
    cta: 'Lihat Langkah 3 Hari',
  },
  {
    num: '3',
    title: 'Istirahat atau cari teman cerita',
    desc: 'Kalau mulai penat, coba latihan tarik napas 1 menit atau hubungi konselor di menu Bantuan.',
    href: '/app/jeda',
    cta: 'Coba Istirahat Sebentar',
  },
];

export function QuickGuideCard() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (localStorage.getItem('sumeleh-hide-guide') === '1') {
      setHidden(true);
    }
  }, []);

  function toggleGuide(nextHidden: boolean) {
    setHidden(nextHidden);
    localStorage.setItem('sumeleh-hide-guide', nextHidden ? '1' : '0');
  }

  if (hidden) {
    return (
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => toggleGuide(false)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--accent-indigo)] transition hover:bg-[var(--bg-subtle)]"
        >
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Bingung cara pakainya? Lihat panduan</span>
        </button>
      </div>
    );
  }

  return (
    <section
      aria-label="Panduan singkat cara pakai Sumeleh"
      className="ios-card p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-[var(--accent-indigo)]" aria-hidden="true" />
          <h2 className="font-heading text-base font-bold sm:text-lg">
            Baru pertama kali buka? Ikuti 3 langkah mudah ini
          </h2>
        </div>
        <button
          type="button"
          onClick={() => toggleGuide(true)}
          aria-label="Tutup panduan"
          className="rounded-full p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--bg-subtle)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {STEPS.map((s) => (
          <Link
            key={s.num}
            href={s.href}
            className="group flex flex-col justify-between rounded-2xl border border-[var(--border-soft)]/80 bg-[var(--bg-page)]/80 p-4 transition hover:border-[var(--accent-indigo)]/50 hover:bg-[var(--bg-surface)]"
          >
            <div>
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-indigo)] text-xs font-bold text-white">
                {s.num}
              </span>
              <h3 className="mt-2.5 text-sm font-semibold text-[var(--text-primary)]">
                {s.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                {s.desc}
              </p>
            </div>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-indigo)]">
              <span>{s.cta}</span>
              <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function FeatureHint({
  title = 'Cara pakai',
  text,
}: {
  title?: string;
  text: string;
}) {
  return (
    <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)]/85 px-4 py-3 text-xs leading-relaxed text-[var(--text-muted)]">
      <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-indigo)]" aria-hidden="true" />
      <p>
        <strong className="text-[var(--text-primary)]">{title}: </strong>
        {text}
      </p>
    </div>
  );
}
