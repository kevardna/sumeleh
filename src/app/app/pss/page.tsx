'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { calculatePss10Score } from '@/lib/sumeleh-score';
import { PSS10_OPTIONS, PSS10_QUESTIONS } from '@/lib/recovery-templates';
import { FeatureHint } from '@/components/quick-guide-card';
import { CheckSubTabs } from '@/components/ios-subtabs';
import type { PssResult } from '@/types/database';

export default function PssPage() {
  const [answers, setAnswers] = useState<number[]>(Array(10).fill(2));
  const [history, setHistory] = useState<PssResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [savedResult, setSavedResult] = useState<{
    totalScore: number;
    category: string;
    interpretation: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function loadHistory() {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from('pss_results')
      .select('*')
      .eq('user_id', user.id)
      .order('taken_at', { ascending: false })
      .limit(10);
    setHistory((data as PssResult[]) ?? []);
  }

  useEffect(() => {
    loadHistory();
  }, []);

  const latestTaken = history[0]?.taken_at ? new Date(history[0].taken_at) : null;
  const daysSinceLast = latestTaken
    ? Math.floor((Date.now() - latestTaken.getTime()) / (1000 * 60 * 60 * 24))
    : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const result = calculatePss10Score(answers);
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.from('pss_results').insert({
        user_id: user.id,
        answers,
        total_score: result.totalScore,
      });

      if (error) {
        setErrorMsg('Gagal menyimpan hasil PSS-10.');
        setLoading(false);
        return;
      }

      setSavedResult(result);
      await loadHistory();
    } catch {
      setErrorMsg('Terjadi kesalahan saat menghitung PSS-10.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <CheckSubTabs />
      <div>
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">
          Cek Tingkat Stres (2 Mingguan)
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Jawab 10 pertanyaan singkat tentang perasaanmu dalam 2 minggu terakhir
          (menggunakan standar kuesioner PSS-10).
        </p>
      </div>

      <FeatureHint
        title="Tentang PSS-10"
        text="PSS-10 (Perceived Stress Scale) adalah kuesioner standar psikologi 10 pertanyaan yang diisi tiap 2 minggu. Pilih jawaban sesuai perasaanmu dalam 2 minggu terakhir—ini pemantauan mandiri, bukan diagnosis medis."
      />

      {daysSinceLast !== null && daysSinceLast < 14 && (
        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 text-sm text-[var(--text-muted)]">
          Kamu baru mengisi PSS-10 <strong>{daysSinceLast} hari</strong> lalu.
          Pengisian berikutnya disarankan dalam{' '}
          <strong>{14 - daysSinceLast} hari</strong> lagi, namun kamu tetap boleh
          mengisinya kapan saja jika merasa perlu.
        </div>
      )}

      {savedResult && (
        <div
          role="status"
          className="rounded-2xl border border-[var(--accent-indigo)]/40 bg-[var(--accent-indigo)]/10 p-6 space-y-2"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent-indigo)]">
            Hasil PSS-10 Tersimpan
          </p>
          <p className="font-heading text-2xl font-bold">
            Skor Total: {savedResult.totalScore} / 40 ({savedResult.category})
          </p>
          <p className="text-sm text-[var(--text-primary)]">
            {savedResult.interpretation}
          </p>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-[#C4503C]/40 bg-[#C4503C]/10 p-3 text-sm text-[#9E3928] dark:text-[#F28B79]"
        >
          {errorMsg}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6"
      >
        {PSS10_QUESTIONS.map((q, idx) => (
          <fieldset
            key={q.index}
            className="space-y-2.5 border-b border-[var(--border-soft)] pb-5 last:border-b-0 last:pb-0"
          >
            <legend className="text-sm font-medium leading-relaxed">
              {idx + 1}. {q.text}
            </legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {PSS10_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    const next = [...answers];
                    next[idx] = opt.value;
                    setAnswers(next);
                  }}
                  aria-pressed={answers[idx] === opt.value}
                  className={`touch-target rounded-xl border px-2.5 py-2 text-xs font-medium transition ${
                    answers[idx] === opt.value
                      ? 'border-[var(--accent-indigo)] bg-[var(--accent-indigo)] text-white'
                      : 'border-[var(--border-soft)] bg-[var(--bg-page)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>
        ))}

        <button
          type="submit"
          disabled={loading}
          className="touch-target w-full rounded-xl bg-[var(--accent-indigo)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-indigo-hover)] disabled:opacity-60"
        >
          {loading ? 'Menyimpan...' : 'Hitung & Simpan Skor PSS-10'}
        </button>
      </form>

      {/* Riwayat PSS-10 */}
      <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
        <h2 className="font-heading text-xl font-semibold">Riwayat PSS-10</h2>
        {history.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--text-muted)]">
            Belum ada riwayat pengisian PSS-10.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-[var(--border-soft)]">
            {history.map((item) => (
              <li key={item.id} className="flex items-center justify-between py-3 text-sm">
                <span>
                  {new Date(item.taken_at).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
                <span className="font-semibold text-[var(--accent-indigo)]">
                  Skor: {item.total_score} / 40
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
