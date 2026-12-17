import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Compass,
  HeartHandshake,
  History,
  LayoutDashboard,
  Layers,
  Lock,
  Settings,
  ShieldCheck,
  SmilePlus,
  Wind,
} from 'lucide-react';
import { SumelehBrand } from '@/components/sumeleh-brand';
import { ThemeToggleButton } from '@/components/theme-provider';
import { DisclaimerFooter } from '@/components/disclaimer-footer';
import {
  K_ANONYMITY_MIN,
  SUMELEH_SCORE_WEIGHTS,
  SUMELEH_THRESHOLDS,
  SUMELEH_WORKLOAD_MAX,
} from '@/config/score-config';

export const metadata: Metadata = {
  title: 'Guide Book — Sumeleh',
  description:
    'Panduan lengkap seluruh fitur Sumeleh: Mode Sinau & Makarya, Cek Kondisi 10 Detik, Tata Beban, PSS-10, Tenangkan Diri, Rencana Pulih 3 Hari, dan Privasi.',
};

const TOC_ITEMS = [
  { href: '#tentang', label: '1. Tentang & Filosofi' },
  { href: '#mode', label: '2. Mode Sinau & Makarya' },
  { href: '#alur-mulai', label: '3. Daftar, Masuk & Onboarding' },
  { href: '#dasbor', label: '4. Dasbor Beranda' },
  { href: '#cek-kondisi', label: '5. Cek Kondisi (3 Cara)' },
  { href: '#rumus-lampu', label: '6. Rumus Skor & Lampu Sumeleh' },
  { href: '#tenangkan-diri', label: '7. Tenangkan Diri & Rencana Pulih' },
  { href: '#riwayat-bantuan', label: '8. Riwayat & Layanan Bantuan' },
  { href: '#privasi', label: '9. Pengaturan, Privasi & k-Anonymity' },
];

export default function GuideBookPage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Navbar bergaya iOS */}
      <header className="ios-glass sticky top-0 z-30 border-b border-[var(--border-soft)]/60">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <SumelehBrand href="/" badge="Guide Book" />

          <nav className="flex shrink-0 items-center gap-1.5 sm:gap-2.5" aria-label="Navigasi Guide Book">
            <ThemeToggleButton />
            <Link
              href="/"
              className="touch-target inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)]/80 px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)] active:scale-[0.98] sm:px-4 sm:text-sm"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Beranda</span>
            </Link>
            <Link
              href="/daftar"
              className="touch-target inline-flex items-center justify-center whitespace-nowrap rounded-full bg-[var(--accent-indigo)] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[var(--accent-indigo-hover)] active:scale-[0.98] sm:px-5 sm:text-sm"
            >
              Mulai Gratis
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        {/* Header Guide Book */}
        <section className="ios-card p-7 sm:p-10">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-soft)] bg-[var(--bg-subtle)]/70 px-3.5 py-1 text-xs font-semibold text-[var(--accent-indigo)]">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Panduan Lengkap Aplikasi Web</span>
            </div>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Guide Book Sumeleh
            </h1>
            <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
              Panduan menyeluruh untuk memahami cara kerja seluruh fitur di Sumeleh—mulai dari
              pemilihan mode aktivitas, pemeriksaan kondisi harian, perhitungan skor beban yang
              transparan, latihan jeda dan pemulihan, hingga kendali privasi data pribadi Anda.
            </p>
          </div>

          {/* Daftar Isi Cepat */}
          <div className="mt-7 border-t border-[var(--border-soft)]/70 pt-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Daftar Isi
            </p>
            <div className="flex flex-wrap gap-2">
              {TOC_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-indigo)] hover:text-[var(--accent-indigo)]"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        </section>

        <div className="mt-8 space-y-8">
          {/* 1. Tentang & Filosofi */}
          <section id="tentang" className="ios-card scroll-mt-24 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#3F8F6B]/15 text-[#3F8F6B]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Bagian 1
                </p>
                <h2 className="font-heading text-xl font-bold sm:text-2xl">
                  Tentang &amp; Prinsip Sumeleh
                </h2>
              </div>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--text-muted)]">
              <p>
                <strong className="text-[var(--text-primary)]">Sumeleh</strong> adalah platform{' '}
                <em>digital wellbeing</em> untuk membantu pelajar, mahasiswa, dan pekerja mengenali
                tanda kelelahan sejak dini sebelum mencapai fase <em>burnout</em>.
              </p>
              <ul className="grid gap-2.5 pt-1 sm:grid-cols-2">
                {[
                  'Bukan alat diagnosis medis dan bukan pengganti psikolog atau tenaga kesehatan.',
                  'Perhitungan skor 100% transparan berbasis rumus terbobot—tanpa kotak hitam AI.',
                  'Mengacu standar durasi tidur 7–8 jam Kemenkes/WHO dan kuesioner standar PSS-10.',
                  'Mendukung tampilan Terang (Light) dan Gelap (Dark) dengan tipografi Plus Jakarta Sans.',
                ].map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2 rounded-xl border border-[var(--border-soft)]/70 bg-[var(--bg-subtle)]/35 p-3"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#3F8F6B]"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 2. Dua Mode */}
          <section id="mode" className="ios-card scroll-mt-24 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-indigo)]/10 text-[var(--accent-indigo)]">
                <Layers className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Bagian 2
                </p>
                <h2 className="font-heading text-xl font-bold sm:text-2xl">
                  Dua Mode Aktivitas: Sinau &amp; Makarya
                </h2>
              </div>
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-indigo)]/10 text-[var(--accent-indigo)]">
                  <BookOpen className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-lg font-bold">Mode Sinau (Pelajar &amp; Mahasiswa)</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  Dirancang untuk ritme belajar. Indikator beban memantau{' '}
                  <strong className="text-[var(--text-primary)]">
                    jumlah deadline tugas dan ujian mingguan
                  </strong>{' '}
                  (acuan maksimal {SUMELEH_WORKLOAD_MAX.sinau} deadline/minggu), agar proses belajar
                  tetap terjaga tanpa mengorbankan waktu tidur.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-indigo)]/10 text-[var(--accent-indigo)]">
                  <Briefcase className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-lg font-bold">Mode Makarya (Pekerja)</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  Dirancang untuk ritme kerja. Indikator beban memantau{' '}
                  <strong className="text-[var(--text-primary)]">
                    akumulasi jam rapat dan lembur mingguan
                  </strong>{' '}
                  (acuan maksimal {SUMELEH_WORKLOAD_MAX.makarya} jam/minggu), dipadukan dengan
                  pengingat jeda mata 20-20-20 dan Rencana Pulih 3 Hari.
                </p>
              </div>
            </div>
          </section>

          {/* 3. Alur Mulai */}
          <section id="alur-mulai" className="ios-card scroll-mt-24 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-indigo)]/10 text-[var(--accent-indigo)]">
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Bagian 3
                </p>
                <h2 className="font-heading text-xl font-bold sm:text-2xl">
                  Pendaftaran, Masuk &amp; Onboarding
                </h2>
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {[
                {
                  route: '/daftar',
                  title: 'Buat Akun',
                  desc: 'Pilih Mode Sinau atau Mode Makarya, masukkan nama panggilan (boleh nama samaran), email, dan kata sandi (minimal 6 karakter).',
                },
                {
                  route: '/onboarding',
                  title: 'Onboarding Singkat',
                  desc: 'Penyesuaian awal preferensi ritme harian dan pengenalan singkat cara membaca Lampu Sumeleh sebelum masuk ke dasbor.',
                },
                {
                  route: '/masuk',
                  title: 'Masuk Akun',
                  desc: 'Akses kembali akun Anda dengan autentikasi Supabase yang terenkripsi untuk melanjutkan pemantauan harian.',
                },
              ].map((step) => (
                <div
                  key={step.route}
                  className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/35 p-5"
                >
                  <span className="inline-block rounded-full bg-[var(--accent-indigo)]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-indigo)]">
                    {step.route}
                  </span>
                  <h3 className="mt-2 font-heading text-base font-bold">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Dasbor Beranda */}
          <section id="dasbor" className="ios-card scroll-mt-24 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#3F8F6B]/15 text-[#3F8F6B]">
                <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Bagian 4
                </p>
                <h2 className="font-heading text-xl font-bold sm:text-2xl">
                  Dasbor Beranda (`/app`)
                </h2>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-muted)]">
              Setelah masuk, Beranda menjadi pusat kendali harian Anda yang menampilkan:
            </p>
            <ul className="mt-3 grid gap-3 text-sm text-[var(--text-muted)] sm:grid-cols-2">
              <li className="rounded-xl border border-[var(--border-soft)]/70 p-3.5">
                <strong className="text-[var(--text-primary)]">Status Lampu Sumeleh &amp; Skor Beban:</strong>{' '}
                Menampilkan skor terbaru (0–100) beserta ajakan cepat jika Anda belum melakukan
                check-in hari ini.
              </li>
              <li className="rounded-xl border border-[var(--border-soft)]/70 p-3.5">
                <strong className="text-[var(--text-primary)]">Panduan 3 Langkah Pengguna Baru:</strong>{' '}
                Kartu orientasi cepat untuk check-in, membaca warna lampu, dan mencoba latihan jeda.
              </li>
              <li className="rounded-xl border border-[var(--border-soft)]/70 p-3.5">
                <strong className="text-[var(--text-primary)]">Pemicu Kelelahan (&ldquo;Apa yang Bikin Kamu Capek?&rdquo;):</strong>{' '}
                Memecah kontribusi beban dari faktor tugas/rapat, tidur, suasana hati, dan layar.
              </li>
              <li className="rounded-xl border border-[var(--border-soft)]/70 p-3.5">
                <strong className="text-[var(--text-primary)]">Tren 7 Hari Terakhir:</strong>{' '}
                Grafik visual perkembangan skor harian selama seminggu terakhir plus akses ke
                Rencana Pulih 3 Hari dan Istirahat Sebentar.
              </li>
            </ul>
          </section>

          {/* 5. Cek Kondisi 3 Cara */}
          <section id="cek-kondisi" className="ios-card scroll-mt-24 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-indigo)]/10 text-[var(--accent-indigo)]">
                <SmilePlus className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Bagian 5
                </p>
                <h2 className="font-heading text-xl font-bold sm:text-2xl">
                  Cek Kondisi Hari Ini (3 Metode)
                </h2>
              </div>
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-3">
              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
                <span className="text-xs font-semibold text-[#3F8F6B]">/app/checkin</span>
                <h3 className="mt-1 font-heading text-lg font-bold">Cek Cepat (10 Detik)</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  Isi 4 hal sederhana: perasaan hari ini (Sangat Berat s.d. Sumeleh), jam tidur
                  semalam, jam layar di luar belajar/kerja, dan jumlah deadline atau jam
                  rapat/lembur. Pratinjau Lampu Sumeleh langsung terlihat sebelum disimpan.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
                <span className="text-xs font-semibold text-[var(--accent-indigo)]">/app/main</span>
                <h3 className="mt-1 font-heading text-lg font-bold">
                  Main Pilah Tugas / Tata Beban (30 Detik)
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  Mini-game interaktif untuk memilah daftar tugas atau aktivitas yang menumpuk ke
                  dalam prioritas yang lebih ringan dan realistis.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
                <span className="text-xs font-semibold text-[var(--accent-indigo)]">/app/pss</span>
                <h3 className="mt-1 font-heading text-lg font-bold">
                  Cek Stres Berkala (PSS-10)
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  Kuesioner psikologi standar <em>Perceived Stress Scale</em> (10 pertanyaan
                  tentang kondisi 2 minggu terakhir) dengan hasil skor objektif dan riwayat
                  evaluasi berkala.
                </p>
              </div>
            </div>
          </section>

          {/* 6. Rumus & Lampu Sumeleh */}
          <section id="rumus-lampu" className="ios-card scroll-mt-24 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#D9A31C]/15 text-[#D9A31C]">
                <ClipboardList className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Bagian 6
                </p>
                <h2 className="font-heading text-xl font-bold sm:text-2xl">
                  Rumus Skor Beban &amp; Arti Lampu Sumeleh
                </h2>
              </div>
            </div>

            <div className="mt-5 grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/35 p-5">
                <h3 className="font-heading text-base font-bold">Bobot Perhitungan (0 – 100)</h3>
                <ul className="mt-3 space-y-2.5 text-sm text-[var(--text-muted)]">
                  <li className="flex items-center justify-between border-b border-[var(--border-soft)]/60 pb-2">
                    <span>Beban Tugas / Rapat &amp; Lembur</span>
                    <strong className="text-[var(--text-primary)]">
                      {Math.round(SUMELEH_SCORE_WEIGHTS.workload * 100)}%
                    </strong>
                  </li>
                  <li className="flex items-center justify-between border-b border-[var(--border-soft)]/60 pb-2">
                    <span>Jam Tidur (acuan ideal 8 jam)</span>
                    <strong className="text-[var(--text-primary)]">
                      {Math.round(SUMELEH_SCORE_WEIGHTS.sleep * 100)}%
                    </strong>
                  </li>
                  <li className="flex items-center justify-between border-b border-[var(--border-soft)]/60 pb-2">
                    <span>Suasana Hati / Mood (skala 1–5)</span>
                    <strong className="text-[var(--text-primary)]">
                      {Math.round(SUMELEH_SCORE_WEIGHTS.mood * 100)}%
                    </strong>
                  </li>
                  <li className="flex items-center justify-between">
                    <span>Jam Layar di Luar Belajar/Kerja (acuan ≤ 3 jam)</span>
                    <strong className="text-[var(--text-primary)]">
                      {Math.round(SUMELEH_SCORE_WEIGHTS.screen * 100)}%
                    </strong>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                {SUMELEH_THRESHOLDS.map((t) => {
                  const dotColor =
                    t.level === 'hijau'
                      ? 'bg-[#3F8F6B]'
                      : t.level === 'kuning'
                        ? 'bg-[#D9A31C]'
                        : 'bg-[#C4503C]';
                  return (
                    <div
                      key={t.level}
                      className="flex items-start gap-3.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4"
                    >
                      <span
                        className={`mt-1 h-4 w-4 shrink-0 rounded-full ${dotColor}`}
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-bold text-[var(--text-primary)]">
                          {t.label} ({t.min}–{t.max})
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-muted)]">
                          {t.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 7. Tenangkan Diri & Rencana Pulih */}
          <section id="tenangkan-diri" className="ios-card scroll-mt-24 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#3F8F6B]/15 text-[#3F8F6B]">
                <Wind className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Bagian 7
                </p>
                <h2 className="font-heading text-xl font-bold sm:text-2xl">
                  Tenangkan Diri &amp; Rencana Pulih 3 Hari
                </h2>
              </div>
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
                <span className="text-xs font-semibold text-[#3F8F6B]">/app/jeda</span>
                <h3 className="mt-1 font-heading text-lg font-bold">Istirahat Sebentar</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  Menyediakan pemandu latihan napas interaktif dengan pilihan teknik{' '}
                  <strong className="text-[var(--text-primary)]">Napas 4-7-8</strong> dan{' '}
                  <strong className="text-[var(--text-primary)]">Box Breathing 4-4-4-4</strong>,
                  serta pengatur waktu{' '}
                  <strong className="text-[var(--text-primary)]">Aturan Mata 20-20-20</strong>{' '}
                  (setiap 20 menit menatap layar, istirahatkan mata selama 20 detik ke objek
                  berjarak ~6 meter).
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
                <span className="text-xs font-semibold text-[var(--accent-indigo)]">/app/rencana</span>
                <h3 className="mt-1 font-heading text-lg font-bold">Langkah 3 Hari (Rencana Pulih)</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  Panduan aksi bertahap selama 3 hari yang disesuaikan dengan kondisi lampu dan
                  mode aktivitas Anda—mulai dari menata ulang tidur, mengurangi distraksi layar,
                  hingga membagi beban kerja menjadi porsi kecil.
                </p>
              </div>
            </div>
          </section>

          {/* 8. Riwayat & Bantuan */}
          <section id="riwayat-bantuan" className="ios-card scroll-mt-24 p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-indigo)]/10 text-[var(--accent-indigo)]">
                    <History className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Bagian 8A · /app/riwayat
                    </p>
                    <h2 className="font-heading text-xl font-bold">Riwayat &amp; Tren</h2>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                  Menyimpan seluruh catatan check-in harian, perubahan status Lampu Sumeleh, dan
                  riwayat skor PSS-10 Anda agar pola kelelahan mudah ditinjau ulang kapan saja.
                </p>
              </div>

              <div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#3F8F6B]/15 text-[#3F8F6B]">
                    <HeartHandshake className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Bagian 8B · /app/bantuan
                    </p>
                    <h2 className="font-heading text-xl font-bold">Layanan Bantuan &amp; Konselor</h2>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                  Menampilkan kontak layanan resmi{' '}
                  <strong className="text-[var(--text-primary)]">
                    Healthline Kemenkes RI / Sejiwa (119 ext. 8)
                  </strong>{' '}
                  dan <strong className="text-[var(--text-primary)]">Halo Kemenkes (1500-567)</strong>.
                  Tersedia juga fitur opsional untuk membagikan ringkasan skor terakhir ke
                  konselor hanya jika Anda memberikan izin eksplisit.
                </p>
              </div>
            </div>
          </section>

          {/* 9. Pengaturan & Privasi */}
          <section id="privasi" className="ios-card scroll-mt-24 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-indigo)]/10 text-[var(--accent-indigo)]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Bagian 9 · /app/pengaturan &amp; /admin
                </p>
                <h2 className="font-heading text-xl font-bold sm:text-2xl">
                  Pengaturan, Kontrol Data &amp; Privasi k-Anonymity
                </h2>
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/35 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                  <Settings className="h-4 w-4 text-[var(--accent-indigo)]" aria-hidden="true" />
                  <span>Ganti Mode Kapan Saja</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                  Pengguna bebas berpindah antara Mode Sinau dan Mode Makarya melalui halaman
                  Pengaturan tanpa kehilangan riwayat check-in.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/35 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                  <ShieldCheck className="h-4 w-4 text-[#3F8F6B]" aria-hidden="true" />
                  <span>Ekspor &amp; Hapus Data</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                  Anda memiliki kendali penuh untuk mengunduh salinan data pribadi maupun menghapus
                  akun beserta seluruh catatan secara permanen.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/35 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                  <Lock className="h-4 w-4 text-[var(--accent-indigo)]" aria-hidden="true" />
                  <span>Privasi Agregat (k ≥ {K_ANONYMITY_MIN})</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                  Catatan individu tidak pernah ditampilkan di panel admin institusi. Statistik
                  kelompok hanya muncul jika terdapat minimal {K_ANONYMITY_MIN} responden unik.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* CTA Bawah */}
        <section className="mt-10 text-center">
          <div className="ios-card inline-flex flex-col items-center gap-4 px-8 py-7 sm:flex-row sm:text-left">
            <div>
              <h2 className="font-heading text-lg font-bold">Siap mencoba Sumeleh?</h2>
              <p className="text-sm text-[var(--text-muted)]">
                Mulai cek kondisimu dalam 10 detik dan jaga ritme harianmu.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              <Link
                href="/daftar"
                className="touch-target inline-flex items-center justify-center rounded-full bg-[var(--accent-indigo)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-indigo-hover)]"
              >
                Daftar Gratis
              </Link>
              <Link
                href="/"
                className="touch-target inline-flex items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)]"
              >
                Kembali ke Home
              </Link>
            </div>
          </div>
        </section>
      </main>

      <DisclaimerFooter />
    </div>
  );
}
