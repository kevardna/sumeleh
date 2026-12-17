'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { SumelehBrand } from '@/components/sumeleh-brand';
import { ThemeToggleButton } from '@/components/theme-provider';
import { DisclaimerFooter } from '@/components/disclaimer-footer';

function MasukForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get('error');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    errorParam === 'nonaktif'
      ? 'Akun Anda sedang dinonaktifkan oleh admin institusi. Silakan hubungi pengelola.'
      : null
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMsg('Email atau kata sandi belum sesuai. Silakan periksa kembali.');
        setLoading(false);
        return;
      }

      if (data.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role, is_active, consent_at')
          .eq('id', data.user.id)
          .maybeSingle();

        if (profile && !profile.is_active) {
          await supabase.auth.signOut();
          setErrorMsg('Akun Anda sedang dinonaktifkan oleh admin institusi.');
          setLoading(false);
          return;
        }

        const targetPath =
          profile?.role === 'admin'
            ? '/admin'
            : !profile?.consent_at
            ? '/onboarding'
            : '/app';

        setRedirecting(true);
        setSuccessMsg('Login berhasil! Sedang mengalihkan ke dashboard Anda...');
        router.push(targetPath);
        router.refresh();
        return;
      }
      setLoading(false);
    } catch {
      setErrorMsg('Terjadi kendala saat masuk. Pastikan koneksi dan konfigurasi Supabase aktif.');
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6 shadow-sm sm:p-8">
      <div className="mb-6 space-y-1.5">
        <h1 className="font-heading text-2xl font-bold">Selamat datang kembali</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Masuk ke Sumeleh untuk melanjutkan perjalanan wellbeing-mu.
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

      {successMsg && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 flex items-center gap-2.5 rounded-xl border border-[#3F8F6B]/40 bg-[#3F8F6B]/12 p-3 text-sm font-medium text-[#2D6E51] dark:text-[#6EE0AA]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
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
            className="touch-target w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
            Kata Sandi
          </label>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="touch-target w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
          />
        </div>

        <button
          type="submit"
          disabled={loading || redirecting}
          className="touch-target inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-indigo)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-indigo-hover)] disabled:opacity-70"
        >
          {(loading || redirecting) && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          <span>
            {redirecting
              ? 'Login berhasil, mengalihkan...'
              : loading
              ? 'Memeriksa akun...'
              : 'Masuk'}
          </span>
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
        Belum punya akun?{' '}
        <Link href="/daftar" className="font-semibold text-[var(--accent-indigo)] underline-offset-4 hover:underline">
          Daftar di sini
        </Link>
      </p>
    </div>
  );
}

export default function MasukPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="ios-glass sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border-soft)]/60 px-4 py-3 sm:px-6">
        <SumelehBrand href="/" />
        <ThemeToggleButton />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-8">
        <Suspense fallback={<div className="text-sm text-[var(--text-muted)]">Memuat...</div>}>
          <MasukForm />
        </Suspense>
      </main>
      <DisclaimerFooter />
    </div>
  );
}
