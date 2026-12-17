'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Users, Activity, ShieldAlert } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { AdminWeeklyTrendChart } from '@/components/admin-charts';
import { INSUFFICIENT_DATA_MESSAGE } from '@/lib/k-anonymity';

interface OverviewData {
  active_users: number;
  unique_respondents: number;
  sufficient_data: boolean;
  message: string | null;
  avg_score: number | null;
  green_pct: number | null;
  yellow_pct: number | null;
  red_pct: number | null;
}

interface GroupAggregateRow {
  group_id: string;
  group_name: string;
  unique_users: number;
  sufficient_data: boolean;
  message: string | null;
  avg_score: number | null;
  green_pct: number | null;
  yellow_pct: number | null;
  red_pct: number | null;
}

interface WeeklyTrendRow {
  week_label: string;
  week_start: string;
  unique_users: number;
  sufficient_data: boolean;
  avg_score: number | null;
  red_pct: number | null;
}

export default function AdminDashboardPage() {
  const [institutionId, setInstitutionId] = useState<string | null>(null);
  const [institutionType, setInstitutionType] = useState<string>('kampus');
  const [threshold, setThreshold] = useState<number>(25);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [groups, setGroups] = useState<GroupAggregateRow[]>([]);
  const [trends, setTrends] = useState<WeeklyTrendRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  async function loadDashboard() {
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase
      .from('profiles')
      .select('institution_id')
      .eq('id', user.id)
      .single();

    if (!profile?.institution_id) {
      setLoading(false);
      return;
    }

    const instId = profile.institution_id;
    setInstitutionId(instId);

    const { data: inst } = await supabase
      .from('institutions')
      .select('alert_threshold, type')
      .eq('id', instId)
      .single();

    if (inst) {
      setThreshold(inst.alert_threshold);
      setInstitutionType(inst.type);
    }

    const [ovRes, grpRes, trRes] = await Promise.all([
      supabase.rpc('get_institution_overview', { p_institution_id: instId }),
      supabase.rpc('get_group_aggregates', { p_institution_id: instId }),
      supabase.rpc('get_institution_weekly_trends', {
        p_institution_id: instId,
        p_weeks: 4,
      }),
    ]);

    if (ovRes.data) setOverview(ovRes.data as OverviewData);
    if (grpRes.data) setGroups(grpRes.data as GroupAggregateRow[]);
    if (trRes.data) setTrends(trRes.data as WeeklyTrendRow[]);
    setLoading(false);
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleSaveThreshold(e: React.FormEvent) {
    e.preventDefault();
    if (!institutionId) return;
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase
      .from('institutions')
      .update({ alert_threshold: threshold })
      .eq('id', institutionId);

    await supabase.from('audit_logs').insert({
      admin_id: user.id,
      institution_id: institutionId,
      action: 'ubah_ambang_peringatan',
      target: `Ambang lampu merah diatur ke ${threshold}%`,
    });

    setStatusMsg(`Ambang peringatan kolektif disimpan (${threshold}%).`);
  }

  async function handleActOnAlert(groupId: string, groupName: string) {
    if (!institutionId) return;
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const note =
      institutionType === 'perusahaan'
        ? `Tindak lanjut kelompok ${groupName}: Pertimbangkan hari tanpa rapat atau penyesuaian beban minggu ini.`
        : `Tindak lanjut kelompok ${groupName}: Longgarkan jadwal deadline atau koordinasi dengan dosen/wali.`;

    await supabase.from('alert_actions').insert({
      institution_id: institutionId,
      group_id: groupId,
      admin_id: user.id,
      note,
    });

    await supabase.from('audit_logs').insert({
      admin_id: user.id,
      institution_id: institutionId,
      action: 'tindak_lanjut_peringatan',
      target: groupName,
    });

    setStatusMsg(`Tindak lanjut peringatan untuk "${groupName}" tercatat di Laporan Dampak.`);
  }

  if (loading) {
    return <p className="text-sm text-[var(--text-muted)]">Memuat ringkasan institusi...</p>;
  }

  if (!institutionId) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border-soft)] p-6 text-center text-sm text-[var(--text-muted)]">
        Akun admin belum terhubung ke institusi mana pun.
      </div>
    );
  }

  const alertedGroups = groups.filter(
    (g) => g.sufficient_data && g.red_pct !== null && g.red_pct >= threshold
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">
          Dashboard Agregat Institusi
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Seluruh metrik bersifat anonim. Data kelompok hanya tampil jika terdapat
          minimal 5 responden unik (*k-anonymity*).
        </p>
      </div>

      {statusMsg && (
        <div
          role="status"
          className="rounded-xl border border-[#3F8F6B]/40 bg-[#3F8F6B]/10 p-3 text-sm text-[#2D6E51] dark:text-[#6EE0AA]"
        >
          {statusMsg}
        </div>
      )}

      {/* Peringatan Kolektif */}
      {alertedGroups.length > 0 && (
        <section
          role="region"
          aria-label="Peringatan Kolektif"
          className="rounded-2xl border border-[#C4503C]/40 bg-[#C4503C]/10 p-5 space-y-3"
        >
          <div className="flex items-center gap-2 text-[#9E3928] dark:text-[#F28B79]">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-heading text-lg font-bold">
              Peringatan Kolektif ({alertedGroups.length} kelompok melewati ambang {threshold}%)
            </h2>
          </div>

          <div className="space-y-2.5">
            {alertedGroups.map((g) => (
              <div
                key={g.group_id}
                className="flex flex-col justify-between gap-3 rounded-xl bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-semibold">
                    {g.group_name} — {g.red_pct}% Lampu Merah
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Rekomendasi kebijakan:{' '}
                    {institutionType === 'perusahaan'
                      ? 'Pertimbangkan hari tanpa rapat (no-meeting day) atau redistribusi tugas.'
                      : 'Pertimbangkan melonggarkan jadwal deadline tugas/ujian minggu ini.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleActOnAlert(g.group_id, g.group_name)}
                  className="touch-target shrink-0 rounded-xl bg-[#C4503C] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                >
                  Tandai Ditindaklanjuti
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Kartu Ringkasan */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>Pengguna Aktif</span>
          </div>
          <p className="mt-2 font-heading text-3xl font-bold">
            {overview?.active_users ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Activity className="h-4 w-4" aria-hidden="true" />
            <span>Rata-rata Skor (7 Hari)</span>
          </div>
          <p className="mt-2 font-heading text-3xl font-bold">
            {overview?.sufficient_data ? `${overview.avg_score}` : '—'}
          </p>
          {!overview?.sufficient_data && (
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {overview?.message ?? INSUFFICIENT_DATA_MESSAGE}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 sm:col-span-2">
          <p className="text-xs text-[var(--text-muted)]">
            Distribusi Lampu Sumeleh (7 Hari Terakhir)
          </p>
          {overview?.sufficient_data ? (
            <div className="mt-3 space-y-2.5">
              <div className="flex h-4 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                <div
                  style={{ width: `${overview.green_pct ?? 0}%` }}
                  className="bg-[#3F8F6B]"
                  title={`Hijau ${overview.green_pct}%`}
                />
                <div
                  style={{ width: `${overview.yellow_pct ?? 0}%` }}
                  className="bg-[#D9A31C]"
                  title={`Kuning ${overview.yellow_pct}%`}
                />
                <div
                  style={{ width: `${overview.red_pct ?? 0}%` }}
                  className="bg-[#C4503C]"
                  title={`Merah ${overview.red_pct}%`}
                />
              </div>
              <div className="flex flex-wrap gap-4 text-xs font-medium">
                <span className="text-[#3F8F6B]">Hijau: {overview.green_pct}%</span>
                <span className="text-[#D9A31C]">Kuning: {overview.yellow_pct}%</span>
                <span className="text-[#C4503C]">Merah: {overview.red_pct}%</span>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-[var(--text-muted)]">
              {INSUFFICIENT_DATA_MESSAGE}
            </p>
          )}
        </div>
      </div>

      {/* Tren Mingguan & Pengaturan Ambang */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6 lg:col-span-2">
          <h2 className="mb-4 font-heading text-xl font-semibold">
            Tren Mingguan Institusi
          </h2>
          <AdminWeeklyTrendChart data={trends} />
        </section>

        <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
          <h2 className="font-heading text-xl font-semibold">
            Ambang Peringatan
          </h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Peringatan kolektif muncul bila persentase Lampu Merah suatu kelompok
            mencapai ambang ini.
          </p>
          <form onSubmit={handleSaveThreshold} className="mt-5 space-y-4">
            <div>
              <label htmlFor="threshold" className="mb-1.5 block text-sm font-medium">
                Ambang Lampu Merah (%)
              </label>
              <input
                id="threshold"
                type="number"
                min={5}
                max={95}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="touch-target w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="touch-target w-full rounded-xl bg-[var(--accent-indigo)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-indigo-hover)]"
            >
              Simpan Ambang
            </button>
          </form>
        </section>
      </div>

      {/* Perbandingan Kelompok */}
      <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
        <h2 className="mb-4 font-heading text-xl font-semibold">
          Perbandingan Per Kelompok
        </h2>
        {groups.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            Belum ada kelompok terdaftar. Buat kelompok di menu Kelompok &amp; Undangan.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-soft)] text-xs text-[var(--text-muted)]">
                  <th className="py-2.5 pr-4">Kelompok</th>
                  <th className="py-2.5 pr-4">Responden (7 Hari)</th>
                  <th className="py-2.5 pr-4">Rata-rata Skor</th>
                  <th className="py-2.5 pr-4">Hijau / Kuning / Merah</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-soft)]">
                {groups.map((g) => (
                  <tr key={g.group_id}>
                    <td className="py-3 pr-4 font-medium">{g.group_name}</td>
                    <td className="py-3 pr-4">{g.unique_users} orang</td>
                    {g.sufficient_data ? (
                      <>
                        <td className="py-3 pr-4 font-semibold">{g.avg_score}</td>
                        <td className="py-3 pr-4 text-xs">
                          <span className="text-[#3F8F6B]">{g.green_pct}%</span> /{' '}
                          <span className="text-[#D9A31C]">{g.yellow_pct}%</span> /{' '}
                          <span className="text-[#C4503C]">{g.red_pct}%</span>
                        </td>
                        <td className="py-3">
                          {(g.red_pct ?? 0) >= threshold ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#C4503C]/15 px-2.5 py-0.5 text-xs font-semibold text-[#C4503C]">
                              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                              Perlu Perhatian
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#3F8F6B]/15 px-2.5 py-0.5 text-xs font-semibold text-[#3F8F6B]">
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              Stabil
                            </span>
                          )}
                        </td>
                      </>
                    ) : (
                      <td
                        colSpan={3}
                        className="py-3 text-xs italic text-[var(--text-muted)]"
                      >
                        {g.message ?? INSUFFICIENT_DATA_MESSAGE}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
