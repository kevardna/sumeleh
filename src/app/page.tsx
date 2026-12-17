import Link from 'next/link';
import {
  ShieldCheck,
  HeartHandshake,
  BookOpen,
  Briefcase,
  Moon,
  Monitor,
  Smile,
  ListChecks,
  ArrowRight,
  BookMarked,
} from 'lucide-react';
import { SumelehBrand } from '@/components/sumeleh-brand';
import { ThemeToggleButton } from '@/components/theme-provider';
import { DisclaimerFooter } from '@/components/disclaimer-footer';

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Navbar bergaya iOS */}
      <header className="ios-glass sticky top-0 z-30 border-b border-[var(--border-soft)]/60">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <SumelehBrand href="/" />

          <nav className="flex shrink-0 items-center gap-1.5 sm:gap-2.5" aria-label="Navigasi utama">
            <ThemeToggleButton />
            <Link
              href="/masuk"
              className="touch-target inline-flex items-center justify-center whitespace-nowrap rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)]/80 px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)] active:scale-[0.98] sm:px-4 sm:text-sm"
            >
              Masuk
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

      {/* Hero */}
      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-muted)]">
                <span className="h-2 w-2 rounded-full bg-[#3F8F6B]" aria-hidden="true" />
                <span>Teman pantau rasa capek · Pelajar &amp; Pekerja</span>
              </div>

              <h1 className="font-heading text-4xl font-bold leading-tight tracking-tight text-[var(--text-primary)] sm:text-5xl">
                Beban boleh berat, hidup tetap{' '}
                <span className="text-[var(--accent-indigo)]">sumeleh.</span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
                Sering baru sadar capek pas sudah kelelahan banget? Sumeleh bantu kamu
                cek kondisimu cuma dalam 10 detik setiap hari, lihat warna lampumu, dan
                tahu kapan waktunya lanjut atau istirahat sebentar.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/daftar"
                  className="touch-target inline-flex items-center justify-center rounded-full bg-[var(--accent-indigo)] px-6 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-[var(--accent-indigo-hover)]"
                >
                  Daftar &amp; Coba Gratis
                </Link>
                <Link
                  href="/masuk"
                  className="touch-target inline-flex items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-6 py-3 text-base font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)]"
                >
                  Sudah punya akun
                </Link>
              </div>
            </div>

            {/* Ringkasan Ritme Harian (Pengganti Tanda Kondisimu) */}
            <div className="ios-card p-7 sm:p-8">
              <div className="flex items-center justify-between gap-3 border-b border-[var(--border-soft)]/70 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                    Cek Kondisi · 10 Detik
                  </p>
                  <h2 className="mt-1 font-heading text-xl font-bold sm:text-2xl">
                    4 Sinyal Keseimbangan Harian
                  </h2>
                </div>
                <span className="rounded-full bg-[#3F8F6B]/15 px-3 py-1 text-xs font-semibold text-[#3F8F6B]">
                  Transparan
                </span>
              </div>

              <div className="my-6 grid gap-3 sm:grid-cols-2">
                {[
                  {
                    icon: Smile,
                    label: 'Suasana Hati',
                    value: 'Skala 1 – 5',
                    note: 'Bobot 25%',
                  },
                  {
                    icon: Moon,
                    label: 'Jam Tidur',
                    value: 'Target 7–8 jam',
                    note: 'Bobot 25%',
                  },
                  {
                    icon: ListChecks,
                    label: 'Beban Tugas / Rapat',
                    value: 'Sesuai mode',
                    note: 'Bobot 40%',
                  },
                  {
                    icon: Monitor,
                    label: 'Layar di Luar Kerja',
                    value: 'Acuan ≤ 3 jam',
                    note: 'Bobot 10%',
                  },
                ].map((metric) => {
                  const Icon = metric.icon;
                  return (
                    <div
                      key={metric.label}
                      className="rounded-2xl border border-[var(--border-soft)]/80 bg-[var(--bg-subtle)]/45 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-indigo)]/10 text-[var(--accent-indigo)]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                          {metric.note}
                        </span>
                      </div>
                      <p className="mt-2.5 text-sm font-semibold text-[var(--text-primary)]">
                        {metric.label}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">{metric.value}</p>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                Semua skor dihitung dengan rumus terbuka tanpa AI diagnosis—membantumu
                membaca kapan ritme masih seimbang dan kapan perlu jeda sejenak.
              </p>
            </div>
          </div>
        </section>

        {/* Dua Mode */}
        <section className="border-t border-[var(--border-soft)] bg-[var(--bg-surface)]/50 py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 text-center">
              <h2 className="font-heading text-2xl font-bold sm:text-3xl">
                Dirancang untuk ritme belajar dan bekerja
              </h2>
              <p className="mt-2 text-sm text-[var(--text-muted)] sm:text-base">
                Pilih mode yang paling sesuai dengan keseharianmu.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
                <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-indigo)]/10 text-[var(--accent-indigo)]">
                  <BookOpen className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-xl font-semibold">Mode Sinau</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  Untuk siswa dan mahasiswa. Memantau kepadatan deadline tugas dan
                  ujian agar belajar tetap efektif tanpa mengorbankan tidur.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
                <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-indigo)]/10 text-[var(--accent-indigo)]">
                  <Briefcase className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-xl font-semibold">Mode Makarya</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  Untuk pekerja. Memantau jam rapat dan lembur mingguan, lengkap
                  dengan latihan jeda 20-20-20 dan Rencana Pulih 3 Hari.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col items-center justify-center gap-2 text-center text-sm text-[var(--text-muted)] sm:flex-row sm:gap-5">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#3F8F6B]" aria-hidden="true" />
                <span>Data pribadimu aman &amp; tidak bisa dilihat orang lain</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <HeartHandshake className="h-4 w-4 text-[var(--accent-indigo)]" aria-hidden="true" />
                <span>Akses cepat curhat konselor &amp; Kemenkes 119 ext. 8</span>
              </span>
            </div>
          </div>
        </section>

        {/* Cara Kerja 3 Langkah untuk Pengguna Baru */}
        <section className="border-t border-[var(--border-soft)] py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 text-center">
              <h2 className="font-heading text-2xl font-bold sm:text-3xl">
                Cara menggunakan Sumeleh dalam 3 langkah
              </h2>
              <p className="mt-2 text-sm text-[var(--text-muted)] sm:text-base">
                Cukup luangkan kurang dari 1 menit sehari—tanpa ribet.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {[
                {
                  step: '1',
                  title: 'Pilih Mode & Masuk',
                  desc: 'Daftar dan pilih Mode Sinau (pelajar/mahasiswa) atau Mode Makarya (pekerja) sesuai keseharianmu.',
                },
                {
                  step: '2',
                  title: 'Cek Rasa atau Main Tata Beban',
                  desc: 'Isi Cek Rasa 10 detik (mood, tidur, layar, beban) atau mainkan mini-game Tata Beban 30 detik.',
                },
                {
                  step: '3',
                  title: 'Ikuti Lampu Sumeleh & Jeda',
                  desc: 'Lihat warna lampumu (Hijau/Kuning/Merah), jalankan Rencana Pulih 3 Hari, Jeda Cerdas, atau hubungi konselor.',
                },
              ].map((item) => (
                <div key={item.step} className="ios-card p-6">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-indigo)] text-sm font-bold text-white">
                    {item.step}
                  </span>
                  <h3 className="mt-4 font-heading text-lg font-semibold">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)]/80 px-5 py-4 text-center text-xs leading-relaxed text-[var(--text-muted)]">
              <strong className="text-[var(--text-primary)]">
                Transparan &amp; Berbasis Standar (Tanpa AI Diagnosis):
              </strong>{' '}
              Evaluasi berkala memakai kuesioner psikologi standar <strong>PSS-10</strong>,
              indikator tidur mengacu anjuran <strong>7–8 jam Kemenkes/WHO</strong>, dan
              rujukan terhubung ke konselor serta <strong>Healthline Kemenkes 119 ext. 8</strong>.
            </div>
          </div>
        </section>

        {/* Last Section: Guide Book */}
        <section className="border-t border-[var(--border-soft)] bg-[var(--bg-surface)]/50 py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="ios-card flex flex-col items-start justify-between gap-6 p-7 sm:flex-row sm:items-center sm:p-10">
              <div className="max-w-2xl space-y-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-soft)] bg-[var(--bg-subtle)]/70 px-3 py-1 text-xs font-semibold text-[var(--accent-indigo)]">
                  <BookMarked className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Panduan Lengkap Pengguna</span>
                </div>
                <h2 className="font-heading text-2xl font-bold sm:text-3xl">
                  Guide Book Sumeleh
                </h2>
                <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                  Pelajari seluruh fitur Sumeleh dalam satu halaman: mulai dari Mode Sinau &amp;
                  Mode Makarya, Cek Kondisi 10 Detik, mini-game Tata Beban, evaluasi PSS-10,
                  latihan Tenangkan Diri, Rencana Pulih 3 Hari, hingga kontrol privasi &amp; akses
                  layanan bantuan.
                </p>
              </div>

              <Link
                href="/guide-book"
                className="touch-target inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--accent-indigo)] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--accent-indigo-hover)] active:scale-[0.98] sm:text-base"
              >
                <span>Buka Guide Book</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <DisclaimerFooter />
    </div>
  );
}
