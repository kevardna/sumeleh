'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  SmilePlus,
  Gamepad2,
  ClipboardList,
  ListChecks,
  Wind,
  PhoneCall,
  History,
  Settings,
  LogOut,
  HeartHandshake,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { SumelehBrand } from '@/components/sumeleh-brand';
import { ThemeToggleButton } from '@/components/theme-provider';
import { DisclaimerFooter } from '@/components/disclaimer-footer';
import type { UserMode } from '@/types/database';

const NAV_ITEMS = [
  { href: '/app', label: 'Dashboard', shortLabel: 'Beranda', icon: LayoutDashboard },
  { href: '/app/main', label: 'Tata Beban', shortLabel: 'Main', icon: Gamepad2 },
  { href: '/app/checkin', label: 'Cek Rasa', shortLabel: 'Cek Rasa', icon: SmilePlus },
  { href: '/app/pss', label: 'PSS-10', shortLabel: 'PSS-10', icon: ClipboardList },
  { href: '/app/rencana', label: 'Rencana Pulih', shortLabel: 'Rencana', icon: ListChecks },
  { href: '/app/jeda', label: 'Jeda Cerdas', shortLabel: 'Jeda', icon: Wind },
  { href: '/app/bantuan', label: 'Bantuan', shortLabel: 'Bantuan', icon: HeartHandshake },
  { href: '/app/riwayat', label: 'Riwayat', shortLabel: 'Riwayat', icon: History },
  { href: '/app/pengaturan', label: 'Pengaturan', shortLabel: 'Atur', icon: Settings },
];

export function AppShell({
  children,
  displayName,
  mode,
}: {
  children: React.ReactNode;
  displayName: string;
  mode: UserMode;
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
      {/* Top Bar bergaya iOS */}
      <header className="ios-glass sticky top-0 z-30 border-b border-[var(--border-soft)]/60">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <SumelehBrand
            href="/app"
            badge={mode === 'sinau' ? 'Sinau' : 'Makarya'}
          />

          <div className="flex items-center gap-2">
            <Link
              href="/app/bantuan"
              className="touch-target hidden items-center gap-1.5 rounded-full bg-[#C4503C]/12 px-3.5 py-2 text-xs font-semibold text-[#9E3928] transition hover:bg-[#C4503C]/20 active:scale-[0.98] dark:text-[#F28B79] sm:inline-flex"
            >
              <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bicara dengan seseorang</span>
            </Link>
            <span className="hidden text-xs text-[var(--text-muted)] md:inline">
              Halo, <strong className="text-[var(--text-primary)]">{displayName}</strong>
            </span>
            <ThemeToggleButton />
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Keluar dari akun"
              title="Keluar"
              className="touch-target inline-flex items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)]/80 px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)] active:scale-[0.98]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="ml-1.5 hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
        {/* Sidebar Desktop bergaya iPadOS */}
        <aside className="hidden w-56 shrink-0 lg:block" aria-label="Menu utama user">
          <nav className="ios-card sticky top-20 space-y-1 p-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`touch-target flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition active:scale-[0.98] ${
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

        {/* Konten Utama */}
        <main className="min-w-0 flex-1 pb-24 lg:pb-6">{children}</main>
      </div>

      {/* Floating Bottom Tab Bar Mobile bergaya iOS */}
      <div className="lg:hidden">
        <nav
          aria-label="Navigasi seluler"
          className="ios-glass fixed bottom-3 left-3 right-3 z-30 flex items-center justify-around rounded-[26px] border border-white/50 px-1.5 py-1.5 shadow-[0_8px_32px_rgba(30,36,51,0.12)] dark:border-white/10 dark:shadow-[0_8px_32px_rgba(0,0,0,0.45)]"
        >
          {NAV_ITEMS.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`touch-target flex flex-col items-center justify-center rounded-2xl px-2 py-1 text-[10px] font-medium transition active:scale-95 ${
                  active
                    ? 'bg-[var(--accent-indigo)]/12 text-[var(--accent-indigo)] font-semibold'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="mt-0.5 whitespace-nowrap">{item.shortLabel}</span>
              </Link>
            );
          })}
          <Link
            href="/app/bantuan"
            aria-current={pathname === '/app/bantuan' ? 'page' : undefined}
            className={`touch-target flex flex-col items-center justify-center rounded-2xl px-2 py-1 text-[10px] font-medium transition active:scale-95 ${
              pathname === '/app/bantuan'
                ? 'bg-[#C4503C]/12 text-[#C4503C] font-semibold'
                : 'text-[var(--text-muted)]'
            }`}
          >
            <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            <span className="mt-0.5 whitespace-nowrap">Bantuan</span>
          </Link>
        </nav>
      </div>

      {/* Quick link strip untuk Riwayat & Pengaturan di mobile */}
      <div className="mx-auto flex w-full max-w-6xl justify-center gap-4 px-4 pb-24 lg:hidden">
        <Link href="/app/riwayat" className="text-xs font-medium text-[var(--accent-indigo)] underline">
          Riwayat Check-in
        </Link>
        <span className="text-xs text-[var(--text-muted)]">·</span>
        <Link href="/app/pengaturan" className="text-xs font-medium text-[var(--accent-indigo)] underline">
          Pengaturan &amp; Privasi
        </Link>
      </div>

      <div className="hidden lg:block">
        <DisclaimerFooter />
      </div>
    </div>
  );
}
