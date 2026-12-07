'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookOpen, Briefcase } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { SumelehBrand } from '@/components/sumeleh-brand';
import { ThemeToggleButton } from '@/components/theme-provider';
import { DisclaimerFooter } from '@/components/disclaimer-footer';
import type { UserMode } from '@/types/database';

export default function DaftarPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<UserMode>('sinau');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (password.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: displayName.trim() || 'Sahabat Sumeleh',
          email: email.trim(),
          password,
          mode,
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        setErrorMsg(payload.error || 'Gagal mendaftar. Silakan coba lagi.');
        setLoading(false);
        return;
      }

      if (payload.autoSignIn) {
        const supabase = createClient();
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (signInErr) {
          setErrorMsg(signInErr.message);
          setLoading(false);
          return;
        }

        router.push('/onboarding');
        router.refresh();
      } else {
        setInfoMsg(
          'Pendaftaran berhasil! Silakan periksa email Anda untuk verifikasi sebelum masuk.'
        );
      }
    } catch {
      setErrorMsg('Terjadi kendala saat mendaftar. Pastikan koneksi dan konfigurasi Supabase aktif.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="ios-glass sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border-soft)]/60 px-4 py-3 sm:px-6">
        <SumelehBrand href="/" />
        <ThemeToggleButton />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-lg rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6 shadow-sm sm:p-8">
          <div className="mb-6 space-y-1.5">
            <h1 className="font-heading text-2xl font-bold">Buat akun Sumeleh</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Ruang aman untuk memantau beban harianmu dengan tenang.
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-[#C4503C]/40 bg-[#C4503C]/10 p-3 text-sm text-[#9E3928] dark:text-[#F28B79]"
            >
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div
              role="status"
              className="mb-4 rounded-xl border border-[#3F8F6B]/40 bg-[#3F8F6B]/10 p-3 text-sm text-[#2D6E51] dark:text-[#6EE0AA]"
            >
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <span className="mb-2 block text-sm font-medium">
                Pilih mode keseharianmu
              </span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setMode('sinau')}
                  aria-pressed={mode === 'sinau'}
                  className={`touch-target flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                    mode === 'sinau'
                      ? 'border-[var(--accent-indigo)] bg-[var(--accent-indigo)]/10'
                      : 'border-[var(--border-soft)] bg-[var(--bg-page)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-indigo)]" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-semibold">Mode Sinau</div>
                    <div className="text-xs text-[var(--text-muted)]">
                      Pelajar / Mahasiswa (deadline tugas &amp; ujian)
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
                      : 'border-[var(--border-soft)] bg-[var(--bg-page)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <Briefcase className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-indigo)]" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-semibold">Mode Makarya</div>
                    <div className="text-xs text-[var(--text-muted)]">
                      Pekerja (jam rapat &amp; jam lembur)
                    </div>
                  </div>
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="displayName" className="mb-1.5 block text-sm font-medium">
                Nama Panggilan (atau nama samar)
              </label>
              <input
                id="displayName"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Contoh: Ardi"
                className="touch-target w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="touch-target w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
                Kata Sandi (minimal 6 karakter)
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="touch-target w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="touch-target w-full rounded-xl bg-[var(--accent-indigo)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-indigo-hover)] disabled:opacity-60"
            >
              {loading ? 'Mendaftarkan...' : 'Lanjutkan ke Onboarding'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
            Sudah punya akun?{' '}
            <Link href="/masuk" className="font-semibold text-[var(--accent-indigo)] underline-offset-4 hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>
      </main>
      <DisclaimerFooter />
    </div>
  );
}
