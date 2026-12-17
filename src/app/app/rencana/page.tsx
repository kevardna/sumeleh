'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Circle, RefreshCw } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { getDefaultRecoverySteps } from '@/lib/recovery-templates';
import { FeatureHint } from '@/components/quick-guide-card';
import { CalmSubTabs } from '@/components/ios-subtabs';
import type {
  ContentItem,
  RecoveryPlan,
  RecoveryStepDone,
  SumelehLevel,
  UserMode,
} from '@/types/database';

export default function RencanaPulihPage() {
  const [plan, setPlan] = useState<RecoveryPlan | null>(null);
  const [doneIndices, setDoneIndices] = useState<Set<number>>(new Set());
  const [tips, setTips] = useState<ContentItem[]>([]);
  const [mode, setMode] = useState<UserMode>('sinau');
  const [currentLevel, setCurrentLevel] = useState<SumelehLevel>('hijau');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  async function loadData() {
    setLoading(true);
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

    const userMode = (profile?.mode as UserMode) ?? 'sinau';
    setMode(userMode);

    const { data: latestCheckin } = await supabase
      .from('checkins')
      .select('level')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(1)
      .maybeSingle();

    const level = (latestCheckin?.level as SumelehLevel) ?? 'hijau';
    setCurrentLevel(level);

    const { data: existingPlan } = await supabase
      .from('recovery_plans')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    let activePlan = existingPlan as RecoveryPlan | null;

    if (!activePlan) {
      const steps = getDefaultRecoverySteps(level, userMode);
      const { data: inserted } = await supabase
        .from('recovery_plans')
        .insert({
          user_id: user.id,
          level,
          steps,
        })
        .select('*')
        .single();
      activePlan = inserted as RecoveryPlan | null;
    }

    setPlan(activePlan);

    if (activePlan) {
      const { data: doneRows } = await supabase
        .from('recovery_steps_done')
        .select('step_index')
        .eq('plan_id', activePlan.id);

      setDoneIndices(
        new Set(((doneRows as RecoveryStepDone[]) ?? []).map((r) => r.step_index))
      );
    }

    const { data: contentRows } = await supabase
      .from('content_items')
      .select('*')
      .in('mode', [userMode, 'semua'])
      .limit(6);

    setTips((contentRows as ContentItem[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function toggleStep(index: number) {
    if (!plan) return;
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const isDone = doneIndices.has(index);
    const next = new Set(doneIndices);

    if (isDone) {
      next.delete(index);
      setDoneIndices(next);
      await supabase
        .from('recovery_steps_done')
        .delete()
        .eq('plan_id', plan.id)
        .eq('step_index', index);
    } else {
      next.add(index);
      setDoneIndices(next);
      await supabase.from('recovery_steps_done').insert({
        plan_id: plan.id,
        user_id: user.id,
        step_index: index,
      });
    }
  }

  async function handleRegeneratePlan() {
    setCreating(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const steps = getDefaultRecoverySteps(currentLevel, mode);
    const { data: inserted } = await supabase
      .from('recovery_plans')
      .insert({
        user_id: user.id,
        level: currentLevel,
        steps,
      })
      .select('*')
      .single();

    if (inserted) {
      setPlan(inserted as RecoveryPlan);
      setDoneIndices(new Set());
    }
    setCreating(false);
  }

  if (loading) {
    return <p className="text-sm text-[var(--text-muted)]">Memuat Rencana Pulih...</p>;
  }

  return (
    <div className="space-y-6">
      <CalmSubTabs />
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold sm:text-3xl">
            Langkah Istirahat 3 Hari
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Saran kegiatan ringan selama 3 hari sesuai warna lampumu ({currentLevel})
            dan {mode === 'sinau' ? 'Mode Sinau' : 'Mode Makarya'}.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRegeneratePlan}
          disabled={creating}
          className="touch-target inline-flex items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium transition hover:bg-[var(--bg-subtle)]"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Perbarui Rencana</span>
        </button>
      </div>

      <FeatureHint text="Klik kartu langkah di bawah untuk mencentangnya sebagai selesai. Jika warna Lampu Sumeleh berubah setelah check-in baru, tekan 'Perbarui Rencana' agar saran menyesuaikan kondisimu." />

      {plan ? (
        <div className="space-y-4">
          {plan.steps.map((step, idx) => {
            const checked = doneIndices.has(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => toggleStep(idx)}
                aria-pressed={checked}
                className={`touch-target flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition ${
                  checked
                    ? 'border-[#3F8F6B]/50 bg-[#3F8F6B]/10'
                    : 'border-[var(--border-soft)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]/40'
                }`}
              >
                {checked ? (
                  <CheckCircle2
                    className="mt-0.5 h-6 w-6 shrink-0 text-[#3F8F6B]"
                    aria-hidden="true"
                  />
                ) : (
                  <Circle
                    className="mt-0.5 h-6 w-6 shrink-0 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                )}
                <div className="space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-indigo)]">
                    Hari {step.day}
                  </span>
                  <h2
                    className={`font-heading text-lg font-semibold ${
                      checked ? 'line-through opacity-75' : ''
                    }`}
                  >
                    {step.title}
                  </h2>
                  <p className="text-sm text-[var(--text-muted)]">
                    {step.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[var(--border-soft)] p-6 text-center text-sm text-[var(--text-muted)]">
          Belum ada rencana pulih. Tekan &ldquo;Perbarui Rencana&rdquo; untuk membuat.
        </div>
      )}

      {tips.length > 0 && (
        <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
          <h2 className="font-heading text-xl font-semibold">
            Tips &amp; Bacaan Pendukung
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {tips.map((tip) => (
              <div
                key={tip.id}
                className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-4"
              >
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-indigo)]">
                  {tip.kind}
                </span>
                <h3 className="mt-1 font-heading text-base font-semibold">
                  {tip.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                  {tip.body}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
