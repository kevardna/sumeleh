'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, Trash2, ShieldOff } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { ConsentShare, Profile, UserMode } from '@/types/database';

export default function PengaturanPrivasiPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [shares, setShares] = useState<ConsentShare[]>([]);
  const [mode, setMode] = useState<UserMode>('sinau');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: prof } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (prof) {
      setProfile(prof as Profile);
      setMode(prof.mode as UserMode);
    }

    const { data: shareRows } = await supabase
      .from('consent_shares')
      .select('*')
      .eq('user_id', user.id)
      .order('granted_at', { ascending: false });

    setShares((shareRows as ConsentShare[]) ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleModeChange(nextMode: UserMode) {
    if (!profile) return;
    setMode(nextMode);
    const supabase = createClient();
    await supabase
      .from('profiles')
      .update({ mode: nextMode })
      .eq('id', profile.id);
    setStatusMsg(`Mode berhasil diubah ke ${nextMode === 'sinau' ? 'Mode Sinau' : 'Mode Makarya'}.`);
  }

  async function handleRevokeShare(id: string) {
    const supabase = createClient();
    await supabase
      .from('consent_shares')
      .update({ revoked_at: new Date().toISOString() })
      .eq('id', id);
    await load();
    setStatusMsg('Izin berbagi ringkasan telah dicabut.');
  }

  async function handleExport(format: 'json' | 'csv') {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const [{ data: checkins }, { data: pss }] = await Promise.all([
      supabase.from('checkins').select('*').eq('user_id', user.id).order('date'),
      supabase.from('pss_results').select('*').eq('user_id', user.id).order('taken_at'),
    ]);

    if (format === 'json') {
      const payload = { profile, checkins: checkins ?? [], pss_results: pss ?? [] };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      });
      triggerDownload(blob, 'sumeleh-data-pribadi.json');
    } else {
      const rows = (checkins ?? []).map((c) =>
        [c.date, c.score, c.level, c.mood, c.sleep_hours, c.screen_hours, c.workload_value].join(',')
      );
      const csv = [
        'tanggal,skor,lampu,mood,jam_tidur,jam_layar,beban',
        ...rows,
      ].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      triggerDownload(blob, 'sumeleh-checkins.csv');
    }
  }

  function triggerDownload(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleDeleteAccount() {
    const confirmed = window.confirm(
      'Apakah Anda yakin ingin menghapus akun dan SELURUH data check-in serta PSS-10 secara permanen? Tindakan ini tidak dapat dibatalkan.'
    );
    if (!confirmed) return;

    setDeleting(true);
    const res = await fetch('/api/account/delete', { method: 'POST' });
    if (res.ok) {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push('/');
      router.refresh();
    } else {
      setStatusMsg('Gagal menghapus akun. Pastikan SUPABASE_SERVICE_ROLE_KEY sudah dikonfigurasi.');
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">
          Pengaturan &amp; Privasi
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Kendali penuh atas mode, persetujuan berbagi, ekspor, dan penghapusan
          datamu.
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

      {/* Mode */}
      <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6 space-y-3">
        <h2 className="font-heading text-xl font-semibold">Mode Aktivitas</h2>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => handleModeChange('sinau')}
            className={`touch-target rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              mode === 'sinau'
                ? 'bg-[var(--accent-indigo)] text-white'
                : 'border border-[var(--border-soft)] bg-[var(--bg-page)]'
            }`}
          >
            Mode Sinau (Pelajar/Mahasiswa)
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('makarya')}
            className={`touch-target rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              mode === 'makarya'
                ? 'bg-[var(--accent-indigo)] text-white'
                : 'border border-[var(--border-soft)] bg-[var(--bg-page)]'
            }`}
          >
            Mode Makarya (Pekerja)
          </button>
        </div>
      </section>

      {/* Riwayat Consent */}
      <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6 space-y-3">
        <h2 className="font-heading text-xl font-semibold">
          Persetujuan Berbagi (Consent)
        </h2>
        <p className="text-xs text-[var(--text-muted)]">
          Persetujuan privasi awal diberikan pada:{' '}
          {profile?.consent_at
            ? new Date(profile.consent_at).toLocaleString('id-ID')
            : '—'}
        </p>

        {shares.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            Belum ada ringkasan yang dibagikan ke konselor.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border-soft)]">
            {shares.map((s) => (
              <li
                key={s.id}
                className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-semibold">{s.shared_with}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Diberikan: {new Date(s.granted_at).toLocaleDateString('id-ID')}
                    {s.revoked_at
                      ? ` · Dicabut: ${new Date(s.revoked_at).toLocaleDateString('id-ID')}`
                      : ' · Aktif'}
                  </p>
                </div>
                {!s.revoked_at && (
                  <button
                    type="button"
                    onClick={() => handleRevokeShare(s.id)}
                    className="touch-target inline-flex items-center gap-1.5 rounded-xl border border-[#C4503C]/40 px-3 py-2 text-xs font-semibold text-[#C4503C]"
                  >
                    <ShieldOff className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Cabut Izin</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Ekspor Data */}
      <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6 space-y-3">
        <h2 className="font-heading text-xl font-semibold">Ekspor Data Pribadi</h2>
        <p className="text-sm text-[var(--text-muted)]">
          Unduh seluruh catatan check-in dan hasil PSS-10 milikmu kapan saja.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => handleExport('json')}
            className="touch-target inline-flex items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-4 py-2.5 text-sm font-medium hover:bg-[var(--bg-subtle)]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Ekspor JSON</span>
          </button>
          <button
            type="button"
            onClick={() => handleExport('csv')}
            className="touch-target inline-flex items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-4 py-2.5 text-sm font-medium hover:bg-[var(--bg-subtle)]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </section>

      {/* Hapus Akun */}
      <section className="rounded-2xl border border-[#C4503C]/35 bg-[#C4503C]/5 p-6 space-y-3">
        <h2 className="font-heading text-xl font-semibold text-[#9E3928] dark:text-[#F28B79]">
          Hapus Akun &amp; Seluruh Data
        </h2>
        <p className="text-sm text-[var(--text-muted)]">
          Menghapus akun akan menghapus permanen profil, check-in, hasil PSS-10,
          dan rencana pulih Anda dari database.
        </p>
        <button
          type="button"
          onClick={handleDeleteAccount}
          disabled={deleting}
          className="touch-target inline-flex items-center gap-2 rounded-xl bg-[#C4503C] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          <span>{deleting ? 'Menghapus...' : 'Hapus Akun Secara Permanen'}</span>
        </button>
      </section>
    </div>
  );
}
