'use client';

import { useEffect, useState } from 'react';
import { Phone, ShieldCheck, Share2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { NATIONAL_HELP_SERVICES } from '@/lib/recovery-templates';
import type { HelpDirectoryItem } from '@/types/database';

export default function BantuanPage() {
  const [services, setServices] = useState<HelpDirectoryItem[]>([]);
  const [institutionId, setInstitutionId] = useState<string | null>(null);
  const [sharedWith, setSharedWith] = useState('Konselor Institusi / BK');
  const [consentChecked, setConsentChecked] = useState(false);
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('institution_id')
        .eq('id', user.id)
        .maybeSingle();

      const instId = profile?.institution_id ?? null;
      setInstitutionId(instId);

      // Catat klik anonim untuk laporan dampak agregat (tanpa user_id)
      await supabase.from('help_click_events').insert({
        institution_id: instId,
      });

      const { data: dir } = await supabase
        .from('help_directory')
        .select('*')
        .order('created_at', { ascending: false });

      setServices((dir as HelpDirectoryItem[]) ?? []);
    }
    load();
  }, []);

  async function handleShareSummary(e: React.FormEvent) {
    e.preventDefault();
    if (!consentChecked) {
      setShareStatus('Silakan centang persetujuan terlebih dahulu sebelum membagikan ringkasan.');
      return;
    }

    setSharing(true);
    setShareStatus(null);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: latestCheckin } = await supabase
      .from('checkins')
      .select('score, level, date')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data: latestPss } = await supabase
      .from('pss_results')
      .select('total_score, taken_at')
      .eq('user_id', user.id)
      .order('taken_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    const { error } = await supabase.from('consent_shares').insert({
      user_id: user.id,
      institution_id: institutionId,
      shared_with: sharedWith.trim() || 'Konselor',
      scope: 'ringkasan_skor_terakhir',
      summary_snapshot: {
        latest_checkin: latestCheckin ?? null,
        latest_pss: latestPss ?? null,
      },
    });

    setSharing(false);
    if (error) {
      setShareStatus('Gagal mencatat persetujuan berbagi ringkasan.');
      return;
    }
    setShareStatus(
      `Ringkasan berhasil disiapkan atas izinmu untuk ${sharedWith}. Kamu dapat mencabut izin ini kapan saja di Pengaturan Privasi.`
    );
    setConsentChecked(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">
          Bicara dengan Seseorang
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Meminta bantuan adalah langkah bijak, bukan tanda kelemahan. Berikut
          layanan yang bisa kamu hubungi dengan aman.
        </p>
      </div>

      {/* Layanan Nasional & Institusi */}
      <div className="grid gap-4 md:grid-cols-2">
        {NATIONAL_HELP_SERVICES.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 space-y-2"
          >
            <span className="inline-block rounded-full bg-[#3F8F6B]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#2D6E51] dark:text-[#6EE0AA]">
              {item.type}
            </span>
            <h2 className="font-heading text-lg font-semibold">{item.name}</h2>
            <p className="flex items-center gap-2 text-sm font-medium text-[var(--accent-indigo)]">
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>{item.contact}</span>
            </p>
            <p className="text-xs text-[var(--text-muted)]">Jam layanan: {item.hours}</p>
          </div>
        ))}

        {services.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 space-y-2"
          >
            <span className="inline-block rounded-full bg-[var(--accent-indigo)]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-indigo)]">
              {item.type}
            </span>
            <h2 className="font-heading text-lg font-semibold">{item.name}</h2>
            <p className="flex items-center gap-2 text-sm font-medium text-[var(--accent-indigo)]">
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>{item.contact}</span>
            </p>
            <p className="text-xs text-[var(--text-muted)]">Jam layanan: {item.hours}</p>
          </div>
        ))}
      </div>

      {/* Opsi Bagikan Ringkasan atas Izin User */}
      <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6 space-y-4">
        <div className="flex items-center gap-2 text-[var(--accent-indigo)]">
          <Share2 className="h-5 w-5" aria-hidden="true" />
          <h2 className="font-heading text-xl font-semibold text-[var(--text-primary)]">
            Bagikan Ringkasan ke Konselor (Opsional)
          </h2>
        </div>
        <p className="text-sm text-[var(--text-muted)]">
          Secara default, konselor maupun admin tidak pernah melihat skormu. Jika
          kamu ingin konselor mengetahui gambaran beban terakhirmu sebelum sesi
          konseling, kamu bisa memberikan izin eksplisit di sini.
        </p>

        {shareStatus && (
          <div
            role="status"
            className="rounded-xl border border-[#3F8F6B]/40 bg-[#3F8F6B]/10 p-3 text-sm text-[#2D6E51] dark:text-[#6EE0AA]"
          >
            {shareStatus}
          </div>
        )}

        <form onSubmit={handleShareSummary} className="space-y-4">
          <div>
            <label htmlFor="sharedWith" className="mb-1.5 block text-sm font-medium">
              Nama Konselor / Layanan Tujuan
            </label>
            <input
              id="sharedWith"
              type="text"
              value={sharedWith}
              onChange={(e) => setSharedWith(e.target.value)}
              className="touch-target w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
            />
          </div>

          <label className="touch-target flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={consentChecked}
              onChange={(e) => setConsentChecked(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[var(--accent-indigo)]"
            />
            <span className="text-xs leading-relaxed text-[var(--text-muted)]">
              Saya memberikan izin eksplisit untuk membagikan ringkasan skor beban
              terakhir dan skor PSS-10 terbaru saya kepada penerima di atas.
            </span>
          </label>

          <button
            type="submit"
            disabled={sharing}
            className="touch-target inline-flex items-center gap-2 rounded-xl bg-[var(--accent-indigo)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-indigo-hover)] disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>{sharing ? 'Menyimpan Izin...' : 'Bagikan Ringkasan dengan Izin'}</span>
          </button>
        </form>
      </section>
    </div>
  );
}
