'use client';

import { useEffect, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { PssImpactChart } from '@/components/admin-charts';
import { INSUFFICIENT_DATA_MESSAGE } from '@/lib/k-anonymity';

interface ImpactData {
  sufficient_data: boolean;
  paired_users: number;
  message: string | null;
  before_avg: number | null;
  after_avg: number | null;
  alert_actions_count: number;
  help_clicks_count: number;
}

export default function AdminLaporanPage() {
  const [impact, setImpact] = useState<ImpactData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data: me } = await supabase
        .from('profiles')
        .select('institution_id')
        .eq('id', user.id)
        .single();
      if (!me?.institution_id) {
        setLoading(false);
        return;
      }

      const { data } = await supabase.rpc('get_pss_impact_aggregates', {
        p_institution_id: me.institution_id,
      });
      if (data) setImpact(data as ImpactData);
      setLoading(false);
    }
    load();
  }, []);

  function handleExportCsv() {
    if (!impact) return;
    const csv = [
      'metrik,nilai',
      `responden_pss_berpasangan,${impact.paired_users}`,
      `rata_rata_pss_awal,${impact.sufficient_data ? impact.before_avg : 'data_belum_cukup'}`,
      `rata_rata_pss_terbaru,${impact.sufficient_data ? impact.after_avg : 'data_belum_cukup'}`,
      `peringatan_dini_ditindaklanjuti,${impact.alert_actions_count}`,
      `klik_bicara_dengan_seseorang,${impact.help_clicks_count}`,
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sumeleh-laporan-dampak.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return <p className="text-sm text-[var(--text-muted)]">Memuat laporan dampak...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold sm:text-3xl">
            Laporan Dampak Institusi
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Evaluasi agregat perubahan skor PSS-10 sebelum dan sesudah 2–4 minggu
            serta respons dukungan.
          </p>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="touch-target inline-flex items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium hover:bg-[var(--bg-subtle)]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Ekspor CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="touch-target inline-flex items-center gap-2 rounded-xl bg-[var(--accent-indigo)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-indigo-hover)]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Cetak / Ekspor PDF</span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">
            Responden PSS-10 Berpasangan
          </p>
          <p className="mt-2 font-heading text-3xl font-bold">
            {impact?.paired_users ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">
            Peringatan Dini Ditindaklanjuti
          </p>
          <p className="mt-2 font-heading text-3xl font-bold">
            {impact?.alert_actions_count ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">
            Klik &ldquo;Bicara dengan seseorang&rdquo;
          </p>
          <p className="mt-2 font-heading text-3xl font-bold">
            {impact?.help_clicks_count ?? 0}
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
        <h2 className="mb-1 font-heading text-xl font-semibold">
          Perubahan Rata-rata Skor PSS-10 (Agregat)
        </h2>
        <p className="mb-4 text-xs text-[var(--text-muted)]">
          Penurunan skor PSS-10 menandakan tingkat stres yang dirasakan semakin
          ringan.
        </p>

        {impact?.sufficient_data &&
        impact.before_avg !== null &&
        impact.after_avg !== null ? (
          <PssImpactChart
            beforeAvg={Number(impact.before_avg)}
            afterAvg={Number(impact.after_avg)}
          />
        ) : (
          <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-[var(--border-soft)] bg-[var(--bg-page)] p-4 text-center text-sm text-[var(--text-muted)]">
            {impact?.message ?? INSUFFICIENT_DATA_MESSAGE} (minimal 5 responden
            dengan 2 kali pengisian PSS-10).
          </div>
        )}
      </section>
    </div>
  );
}
