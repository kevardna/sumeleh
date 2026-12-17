import Link from 'next/link';

export function SumelehBrand({
  href = '/',
  badge,
}: {
  href?: string;
  badge?: string;
}) {
  return (
    <Link
      href={href}
      className="inline-flex shrink-0 items-center gap-2.5 text-lg font-bold tracking-tight text-[var(--accent-indigo)] sm:text-xl"
    >
      <span
        className="inline-block h-3.5 w-3.5 rounded-full bg-[#3F8F6B] shadow-[0_0_12px_rgba(63,143,107,0.55)] ring-4 ring-[#3F8F6B]/20"
        aria-hidden="true"
      />
      <span className="font-heading">Sumeleh</span>
      {badge && (
        <span className="rounded-full bg-[var(--accent-indigo)]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-indigo)]">
          {badge}
        </span>
      )}
    </Link>
  );
}
