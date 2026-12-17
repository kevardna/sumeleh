import Link from 'next/link';
import { ShieldCheck, HeartHandshake, BookOpen, Briefcase } from 'lucide-react';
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

            {/* Ilustrasi Lampu Sumeleh */}
            <div className="ios-card p-8">
              <div className="flex flex-col items-center text-center">
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                  Tanda Kondisimu
                </p>
                <h2 className="mt-1 font-heading text-2xl font-bold">
                  Lampu Sumeleh
                </h2>

                <div className="my-7 flex items-center justify-center gap-5">
                  <div className="flex flex-col items-center gap-2">
                    <div className="h-16 w-16 rounded-full bg-[#3F8F6B] shadow-[0_0_28px_rgba(63,143,107,0.45)] ring-4 ring-[#3F8F6B]/20" />
                    <span className="text-xs font-semibold text-[#3F8F6B]">Hijau: Aman</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="h-20 w-20 rounded-full bg-[#D9A31C] shadow-[0_0_32px_rgba(217,163,28,0.45)] ring-4 ring-[#D9A31C]/20" />
                    <span className="text-xs font-semibold text-[#D9A31C]">Kuning: Mulai Capek</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="h-16 w-16 rounded-full bg-[#C4503C] shadow-[0_0_28px_rgba(196,80,60,0.45)] ring-4 ring-[#C4503C]/20" />
                    <span className="text-xs font-semibold text-[#C4503C]">Merah: Perlu Istirahat</span>
                  </div>
                </div>

                <p className="max-w-sm text-sm text-[var(--text-muted)]">
                  Cukup isi perasaan, jam tidur, lama main HP, dan banyaknya tugas/kerjaan—lampu
                  otomatis berubah warna biar kamu tahu kapan harus berhenti sejenak.
                </p>
              </div>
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
      </main>

      <DisclaimerFooter />
    </div>
  );
}
