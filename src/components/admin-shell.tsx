'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  UsersRound,
  UserCog,
  HeartHandshake,
  FileText,
  BarChart3,
  ScrollText,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { SumelehBrand } from '@/components/sumeleh-brand';
import { ThemeToggleButton } from '@/components/theme-provider';
import { DisclaimerFooter } from '@/components/disclaimer-footer';

const ADMIN_NAV = [
  { href: '/admin', label: 'Dashboard Institusi', icon: LayoutDashboard },
  { href: '/admin/kelompok', label: 'Kelompok & Undangan', icon: UsersRound },
  { href: '/admin/pengguna', label: 'Pengguna', icon: UserCog },
  { href: '/admin/bantuan', label: 'Direktori Bantuan', icon: HeartHandshake },
  { href: '/admin/konten', label: 'Konten & Rencana', icon: FileText },
  { href: '/admin/laporan', label: 'Laporan Dampak', icon: BarChart3 },
  { href: '/admin/log', label: 'Audit Log', icon: ScrollText },
];

export function AdminShell({
  children,
  displayName,
  institutionName,
}: {
  children: React.ReactNode;
  displayName: string;
  institutionName: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/masuk');
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="no-print ios-glass sticky top-0 z-30 border-b border-[var(--border-soft)]/60">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <SumelehBrand href="/admin" badge="Admin" />
            <span className="hidden items-center gap-1 rounded-full bg-[#3F8F6B]/15 px-2.5 py-0.5 text-xs font-medium text-[#2D6E51] dark:text-[#6EE0AA] sm:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{institutionName} · Agregat Anonim (k≥5)</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-[var(--text-muted)] md:inline">
              Admin: <strong className="text-[var(--text-primary)]">{displayName}</strong>
            </span>
            <ThemeToggleButton />
            <button
              type="button"
              onClick={handleLogout}
              className="touch-target inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)]/80 px-3.5 py-2 text-xs font-medium transition hover:bg-[var(--bg-subtle)] active:scale-[0.98]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
        <aside className="no-print w-full shrink-0 lg:w-60" aria-label="Menu Admin">
          <nav className="ios-card flex gap-1.5 overflow-x-auto p-2 lg:sticky lg:top-20 lg:flex-col lg:overflow-visible">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`touch-target flex shrink-0 items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition active:scale-[0.98] ${
                    active
                      ? 'bg-[var(--accent-indigo)] text-white shadow-sm'
                      : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]/60 hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <DisclaimerFooter />
    </div>
  );
}
