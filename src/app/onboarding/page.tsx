'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Briefcase, ShieldCheck, LogOut } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { SumelehBrand } from '@/components/sumeleh-brand';
import { ThemeToggleButton } from '@/components/theme-provider';
import { DisclaimerFooter } from '@/components/disclaimer-footer';
import type { Group, Institution, UserMode } from '@/types/database';

export default function OnboardingPage() {
  const router = useRouter();
  const [mode, setMode] = useState<UserMode>('sinau');
  const [inviteCode, setInviteCode] = useState('');
  const [institution, setInstitution] = useState<Institution | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [codeStatus, setCodeStatus] = useState<string | null>(null);
  const [consentChecked, setConsentChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadProfile() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data: profile } = await supabase
        .from('profiles')
        .select('mode, consent_at')
        .eq('id', user.id)
        .maybeSingle();
      if (profile?.mode) setMode(profile.mode as UserMode);
      if (profile?.consent_at) {
        router.replace('/app');
      }
    }
    loadProfile();
  }, [router]);

  async function handleCheckInvite() {
    setCodeStatus(null);
    setInstitution(null);
    setGroups([]);
    setSelectedGroupId('');

    const trimmed = inviteCode.trim().toUpperCase();
    if (!trimmed) return;

    const supabase = createClient();
    const { data: inst } = await supabase
      .from('institutions')
      .select('*')
      .eq('invite_code', trimmed)
      .maybeSingle();

    if (!inst) {
      setCodeStatus('Kode institusi tidak ditemukan. Anda tetap bisa lanjut tanpa institusi.');
      return;
    }

    setInstitution(inst as Institution);
    const { data: grp } = await supabase
      .from('groups')
      .select('*')
      .eq('institution_id', inst.id)
      .order('name');
    setGroups((grp as Group[]) ?? []);
    setCodeStatus(`Terhubung dengan ${inst.name}.`);
  }

  async function handleFinish(e: React.FormEvent) {
    e.preventDefault();
    if (!consentChecked) {
      setErrorMsg('Silakan centang persetujuan privasi terlebih dahulu untuk melanjutkan.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push('/masuk');
        return;
      }

      const { error } = await supabase.from('profiles').upsert({
        id: user.id,
        role: 'user',
        mode,
        display_name:
          (user.user_metadata?.display_name as string) ||
          user.email?.split('@')[0] ||
          'Sahabat Sumeleh',
        email: user.email ?? null,
        institution_id: institution?.id ?? null,
        group_id: selectedGroupId || null,
        is_active: true,
        consent_at: new Date().toISOString(),
      });

      if (error) {
        setErrorMsg('Gagal menyimpan pengaturan onboarding.');
        setLoading(false);
        return;
      }

      router.push('/app');
      router.refresh();
    } catch {
      setErrorMsg('Terjadi kesalahan saat menyimpan onboarding.');
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/masuk');
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="ios-glass sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border-soft)]/60 px-4 py-3 sm:px-6">
        <SumelehBrand href="/onboarding" />
        <div className="flex items-center gap-2">
          <ThemeToggleButton />
          <button
            type="button"
            onClick={handleLogout}
            className="touch-target inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)]/80 px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8">
        <div className="ios-card w-full max-w-xl p-6 sm:p-8">
          <span className="inline-block rounded-full bg-[var(--accent-indigo)]/10 px-3 py-1 text-xs font-semibold text-[var(--accent-indigo)]">
            Langkah terakhir sebelum mulai
          </span>
          <h1 className="mt-2 font-heading text-2xl font-bold">
            Yuk atur dulu biar pas sama kegiatanmu
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">
            Cuma perlu 3 langkah singkat di bawah ini, setelah itu kamu langsung masuk
            ke beranda Sumeleh.
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-[#C4503C]/40 bg-[#C4503C]/10 p-3 text-sm text-[#9E3928] dark:text-[#F28B79]"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleFinish} className="mt-6 space-y-6">
            {/* 1. Pilih Mode */}
            <div>
              <span className="mb-2 block text-sm font-semibold">
                1. Mode Aktivitas
              </span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setMode('sinau')}
                  aria-pressed={mode === 'sinau'}
                  className={`touch-target flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                    mode === 'sinau'
                      ? 'border-[var(--accent-indigo)] bg-[var(--accent-indigo)]/10'
                      : 'border-[var(--border-soft)] bg-[var(--bg-page)]'
                  }`}
                >
                  <BookOpen className="mt-0.5 h-5 w-5 text-[var(--accent-indigo)]" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-semibold">Mode Sinau</div>
                    <div className="text-xs text-[var(--text-muted)]">
                      Pelajar / Mahasiswa
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('makarya')}
                  aria-pressed={mode === 'makarya'}
                  className={`touch-target flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                    mode === 'makarya'
                      ? 'border-[var(--accent-indigo)] bg-[var(--accent-indigo)]/10'
                      : 'border-[var(--border-soft)] bg-[var(--bg-page)]'
                  }`}
                >
                  <Briefcase className="mt-0.5 h-5 w-5 text-[var(--accent-indigo)]" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-semibold">Mode Makarya</div>
                    <div className="text-xs text-[var(--text-muted)]">
                      Pekerja / Karyawan
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* 2. Institusi Opsional */}
            <div className="space-y-3">
              <label htmlFor="inviteCode" className="block text-sm font-semibold">
                2. Kode Institusi (Opsional)
              </label>
              <div className="flex gap-2">
                <input
                  id="inviteCode"
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  placeholder="Contoh: UDN-2026"
                  className="touch-target flex-1 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm uppercase"
                />
                <button
                  type="button"
                  onClick={handleCheckInvite}
                  className="touch-target rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm font-medium transition hover:opacity-90"
                >
                  Cek Kode
                </button>
              </div>
              {codeStatus && (
                <p className="text-xs text-[var(--text-muted)]">{codeStatus}</p>
              )}

              {groups.length > 0 && (
                <div>
                  <label htmlFor="groupSelect" className="mb-1.5 block text-sm font-medium">
                    Pilih Kelompok (Fakultas / Kelas / Divisi)
                  </label>
                  <select
                    id="groupSelect"
                    value={selectedGroupId}
                    onChange={(e) => setSelectedGroupId(e.target.value)}
                    className="touch-target w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
                  >
                    <option value="">-- Pilih kelompok (opsional) --</option>
                    {groups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* 3. Persetujuan Privasi */}
            <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--accent-indigo)]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>3. Persetujuan Privasi &amp; Kendali Data</span>
              </div>
              <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed text-[var(--text-muted)]">
                <li>
                  Data check-in harian, mood, dan hasil PSS-10 Anda bersifat pribadi
                  dan <strong>tidak pernah dapat dilihat oleh Admin institusi</strong>.
                </li>
                <li>
                  Jika Anda terhubung dengan institusi, hanya data agregat anonim
                  yang dihitung bila kelompok memiliki minimal 5 orang.
                </li>
                <li>
                  Anda dapat mengekspor data (JSON/CSV), mencabut persetujuan, atau
                  menghapus akun beserta seluruh data kapan saja di Pengaturan.
                </li>
              </ul>
              <label className="touch-target flex cursor-pointer items-start gap-3 pt-1">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[var(--accent-indigo)]"
                />
                <span className="text-xs font-medium text-[var(--text-primary)]">
                  Saya memahami penjelasan privasi di atas dan setuju menggunakan
                  Sumeleh sebagai alat pendukung wellbeing.
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="touch-target w-full rounded-xl bg-[var(--accent-indigo)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-indigo-hover)] disabled:opacity-60"
            >
              {loading ? 'Menyimpan...' : 'Masuk ke Dashboard Sumeleh'}
            </button>
          </form>
        </div>
      </main>
      <DisclaimerFooter />
    </div>
  );
}
