'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Feather,
  Gamepad2,
  Play,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { CheckSubTabs } from '@/components/ios-subtabs';
import {
  analyzeTataBebanSession,
  buildTataBebanDeck,
  type PlayerChoice,
  type TataBebanCard,
  type TataBebanEvent,
} from '@/lib/tata-beban';
import type { UserMode } from '@/types/database';

const GAME_DURATION_SEC = 30;

export default function TataBebanPage() {
  const [mode, setMode] = useState<UserMode>('sinau');
  const [phase, setPhase] = useState<'intro' | 'playing' | 'result'>('intro');
  const [deck, setDeck] = useState<TataBebanCard[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [events, setEvents] = useState<TataBebanEvent[]>([]);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION_SEC);
  const [cardProgress, setCardProgress] = useState(100);
  const [carriedCount, setCarriedCount] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [dragX, setDragX] = useState(0);

  const cardStartRef = useRef<number>(Date.now());
  const dragStartRef = useRef<number | null>(null);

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

  const currentCard = deck[cardIndex] ?? null;
  // Tempo per kartu makin cepat secara bertahap (3.8 detik -> minimal 2.0 detik)
  const cardLimitMs = Math.max(2000, 3800 - cardIndex * 120);

  const advanceCard = useCallback(
    (choice: PlayerChoice) => {
      if (phase !== 'playing' || !currentCard) return;

      const reactionMs = Math.min(cardLimitMs, Date.now() - cardStartRef.current);
      const nextEvents = [...events, { card: currentCard, choice, reactionMs }];
      setEvents(nextEvents);

      if (choice === 'kerjakan') {
        setCarriedCount((c) => c + 1);
        setFeedback(
          currentCard.kind === 'prioritas'
            ? 'Tepat — prioritas utama'
            : 'Diambil — hati-hati menumpuk'
        );
      } else if (choice === 'lepas') {
        setFeedback(
          currentCard.kind === 'lepas'
            ? 'Sumeleh — dilepas dengan tenang'
            : 'Dilewatkan — ini cukup penting'
        );
      } else {
        setFeedback('Waktu kartu habis');
      }

      setDragX(0);

      if (cardIndex + 1 >= deck.length) {
        setPhase('result');
      } else {
        setCardIndex((idx) => idx + 1);
        cardStartRef.current = Date.now();
        setCardProgress(100);
      }
    },
    [phase, currentCard, cardLimitMs, events, cardIndex, deck.length]
  );

  // Timer global 30 detik
  useEffect(() => {
    if (phase !== 'playing') return;
    const t = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setPhase('result');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [phase]);

  // Timer tempo per kartu
  useEffect(() => {
    if (phase !== 'playing' || !currentCard) return;
    const tick = setInterval(() => {
      const elapsed = Date.now() - cardStartRef.current;
      const pct = Math.max(0, 100 - (elapsed / cardLimitMs) * 100);
      setCardProgress(pct);
      if (elapsed >= cardLimitMs) {
        advanceCard('timeout');
      }
    }, 60);
    return () => clearInterval(tick);
  }, [phase, currentCard, cardLimitMs, advanceCard]);

  // Kontrol keyboard panah kiri / kanan
  useEffect(() => {
    if (phase !== 'playing') return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        advanceCard('lepas');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        advanceCard('kerjakan');
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, advanceCard]);

  function startGame() {
    setDeck(buildTataBebanDeck(mode, 16));
    setCardIndex(0);
    setEvents([]);
    setTimeLeft(GAME_DURATION_SEC);
    setCarriedCount(0);
    setFeedback(null);
    setDragX(0);
    cardStartRef.current = Date.now();
    setCardProgress(100);
    setPhase('playing');
  }

  const analysis = phase === 'result' ? analyzeTataBebanSession(events) : null;

  return (
    <div className="space-y-6">
      <CheckSubTabs />
      <div>
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">
          Main Pilah Tugas
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Permainan pilah kartu 30 detik untuk membaca ritme fokus &amp; beban
          pikiranmu secara santai ({mode === 'sinau' ? 'Mode Sinau' : 'Mode Makarya'}).
        </p>
      </div>

      {/* INTRO */}
      {phase === 'intro' && (
        <section className="ios-card mx-auto max-w-xl p-6 text-center sm:p-8 space-y-6">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-indigo)]/10 text-[var(--accent-indigo)]">
            <Gamepad2 className="h-7 w-7" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h2 className="font-heading text-xl font-bold">
              Pilah dengan tenang sebelum waktu habis
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">
              Kartu aktivitas akan muncul satu per satu dengan tempo yang makin
              cepat. Pilih <strong>Lepas / Tunda</strong> untuk hal yang bisa
              dilepaskan, dan <strong>Kerjakan</strong> untuk prioritas utama.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-left text-xs">
            <div className="rounded-2xl border border-[#3F8F6B]/30 bg-[#3F8F6B]/10 p-3.5">
              <div className="font-semibold text-[#2D6E51] dark:text-[#6EE0AA]">
                ← Kiri: Lepas / Tunda
              </div>
              <p className="mt-1 text-[var(--text-muted)]">
                Distraksi, notif, atau hal yang tidak harus selesai hari ini.
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--accent-indigo)]/30 bg-[var(--accent-indigo)]/10 p-3.5">
              <div className="font-semibold text-[var(--accent-indigo)]">
                Kanan: Kerjakan →
              </div>
              <p className="mt-1 text-[var(--text-muted)]">
                Tenggat mendesak atau pekerjaan inti yang memang perlu ditangani.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={startGame}
            className="touch-target inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-indigo)] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--accent-indigo-hover)] active:scale-[0.98]"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>Mulai Main (30 Detik)</span>
          </button>
        </section>
      )}

      {/* PLAYING */}
      {phase === 'playing' && currentCard && (
        <section className="mx-auto max-w-xl space-y-5">
          {/* HUD */}
          <div className="ios-card flex items-center justify-between px-5 py-3.5 text-sm">
            <div>
              <span className="text-xs text-[var(--text-muted)]">Sisa Waktu</span>
              <p className="font-heading text-xl font-bold text-[var(--accent-indigo)]">
                {timeLeft}d
              </p>
            </div>
            <div className="text-center">
              <span className="text-xs text-[var(--text-muted)]">Kartu</span>
              <p className="font-semibold">
                {cardIndex + 1} / {deck.length}
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-[var(--text-muted)]">Beban Diambil</span>
              <p className="font-semibold">{carriedCount}</p>
            </div>
          </div>

          {/* Kartu Interaktif (Geser / Tap / Keyboard) */}
          <div
            onPointerDown={(e) => {
              dragStartRef.current = e.clientX;
            }}
            onPointerMove={(e) => {
              if (dragStartRef.current === null) return;
              setDragX(Math.max(-120, Math.min(120, e.clientX - dragStartRef.current)));
            }}
            onPointerUp={() => {
              if (dragStartRef.current === null) return;
              if (dragX <= -55) advanceCard('lepas');
              else if (dragX >= 55) advanceCard('kerjakan');
              else setDragX(0);
              dragStartRef.current = null;
            }}
            onPointerCancel={() => {
              dragStartRef.current = null;
              setDragX(0);
            }}
            style={{
              transform: `translateX(${dragX}px) rotate(${dragX * 0.04}deg)`,
            }}
            className="ios-card select-none touch-none overflow-hidden p-6 text-center transition-transform duration-150 sm:p-8"
          >
            {/* Bar tempo kartu */}
            <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--accent-indigo)] transition-all duration-75"
                style={{ width: `${cardProgress}%` }}
              />
            </div>

            <span className="inline-block rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-xs font-semibold text-[var(--text-muted)]">
              {currentCard.tag}
            </span>

            <h2 className="mt-4 min-h-[72px] font-heading text-2xl font-bold leading-snug">
              {currentCard.text}
            </h2>

            <p className="mt-2 min-h-[20px] text-xs font-medium text-[var(--text-muted)]">
              {feedback ?? 'Geser kartu atau pilih tombol di bawah'}
            </p>
          </div>

          {/* Tombol Aksi */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => advanceCard('lepas')}
              className="touch-target flex items-center justify-center gap-2 rounded-2xl border border-[#3F8F6B]/40 bg-[#3F8F6B]/12 px-4 py-4 text-sm font-semibold text-[#2D6E51] transition hover:bg-[#3F8F6B]/20 active:scale-[0.98] dark:text-[#6EE0AA]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <Feather className="h-4 w-4" aria-hidden="true" />
              <span>Lepas / Tunda</span>
            </button>

            <button
              type="button"
              onClick={() => advanceCard('kerjakan')}
              className="touch-target flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent-indigo)] px-4 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--accent-indigo-hover)] active:scale-[0.98]"
            >
              <span>Kerjakan</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* RESULT */}
      {phase === 'result' && analysis && (
        <section className="ios-card mx-auto max-w-xl space-y-6 p-6 sm:p-8">
          <div className="space-y-2 text-center">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold ${
                analysis.tone === 'hijau'
                  ? 'bg-[#3F8F6B]/15 text-[#2D6E51] dark:text-[#6EE0AA]'
                  : analysis.tone === 'kuning'
                  ? 'bg-[#D9A31C]/15 text-[#946C08] dark:text-[#F5C84C]'
                  : 'bg-[#C4503C]/15 text-[#9E3928] dark:text-[#F28B79]'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Refleksi Ritme 30 Detik</span>
            </span>
            <h2 className="font-heading text-2xl font-bold">{analysis.stateTitle}</h2>
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">
              {analysis.insight}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-[var(--bg-page)] p-3.5">
              <span className="text-[11px] text-[var(--text-muted)]">Ketepatan Pilah</span>
              <p className="mt-1 font-heading text-xl font-bold">
                {analysis.accuracyPct}%
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--bg-page)] p-3.5">
              <span className="text-[11px] text-[var(--text-muted)]">Rata-rata Reaksi</span>
              <p className="mt-1 font-heading text-xl font-bold">
                {analysis.avgReactionSec}d
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--bg-page)] p-3.5">
              <span className="text-[11px] text-[var(--text-muted)]">Menumpuk Beban</span>
              <p className="mt-1 font-heading text-xl font-bold">
                {analysis.overcommitPct}%
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/app/checkin?mood=${analysis.estimatedMood}&from=game&state=${encodeURIComponent(analysis.stateTitle)}`}
              className="touch-target flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent-indigo)] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--accent-indigo-hover)] active:scale-[0.98]"
            >
              <span>Lanjut ke Cek Rasa (Terisi Otomatis)</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={startGame}
              className="touch-target inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border-soft)] bg-[var(--bg-page)] px-5 py-3 text-sm font-medium transition hover:bg-[var(--bg-subtle)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Main Lagi</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
