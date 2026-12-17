'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface SubTabItem {
  href: string;
  label: string;
}

function IosSegmentedTabs({
  items,
  ariaLabel,
}: {
  items: SubTabItem[];
  ariaLabel: string;
}) {
  const pathname = usePathname();

  return (
    <nav
      aria-label={ariaLabel}
      className="inline-flex w-full flex-wrap gap-1 rounded-2xl bg-[var(--bg-subtle)]/80 p-1 sm:w-auto"
    >
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={`touch-target flex flex-1 items-center justify-center whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:flex-initial sm:text-sm ${
              active
                ? 'bg-[var(--bg-surface)] text-[var(--accent-indigo)] shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function CheckSubTabs() {
  return (
    <IosSegmentedTabs
      ariaLabel="Pilihan cara cek kondisi"
      items={[
        { href: '/app/checkin', label: 'Cek Cepat (10d)' },
        { href: '/app/main', label: 'Main Pilah Tugas (30d)' },
        { href: '/app/pss', label: 'Cek Stres (2 Mg)' },
      ]}
    />
  );
}

export function CalmSubTabs() {
  return (
    <IosSegmentedTabs
      ariaLabel="Pilihan tenangkan diri"
      items={[
        { href: '/app/jeda', label: 'Istirahat Sebentar' },
        { href: '/app/rencana', label: 'Langkah 3 Hari' },
      ]}
    />
  );
}
