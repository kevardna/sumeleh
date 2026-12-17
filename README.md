# Sumeleh

> **"Beban boleh berat, hidup tetap sumeleh."**

Sumeleh (Jawa: melepaskan dengan tenang) adalah platform *digital wellbeing* untuk membantu pelajar (**Mode Sinau**) dan pekerja (**Mode Makarya**) mengenali beban yang menumpuk sebelum menjadi burnout (SDG 3, SDG 4, SDG 8).

> **Disclaimer:** Sumeleh adalah alat pendukung, bukan diagnosis dan bukan pengganti psikolog atau tenaga kesehatan.

---

## Fitur Utama

### Role USER (Pelajar & Pekerja)
- **Onboarding & Privasi**: pilih mode (*Sinau* / *Makarya*), hubungkan institusi (opsional via kode undangan), dan persetujuan privasi eksplisit.
- **Dashboard Lampu Sumeleh**: indikator lingkaran bercahaya (Hijau 0–39, Kuning 40–69, Merah 70–100), rincian 4 faktor beban, dan tren 7 hari.
- **Cek Rasa 10 Detik**: check-in harian (mood 1–5 emoji, jam tidur, jam layar non-kerja/belajar, beban tugas atau rapat+lembur).
- **Kuesioner PSS-10 Berkala**: evaluasi stres setiap 2 minggu dengan skor & interpretasi hangat.
- **Rencana Pulih 3 Hari**: langkah kecil otomatis sesuai warna lampu & mode yang dapat dicentang selesai.
- **Jeda Cerdas**: latihan napas (4-7-8 & Box Breathing) dan pengingat aturan mata 20-20-20.
- **Bicara dengan Seseorang**: direktori bantuan (konselor/EAP institusi + Kemenkes 119 ext. 8) dan opsi berbagi ringkasan atas izin eksplisit.
- **Pengaturan Privasi**: kelola consent, ekspor data (JSON/CSV), dan hapus akun beserta seluruh data.

### Role ADMIN (Institusi)
- **Privasi Ketat (*k-anonymity* ≥ 5)**: admin **tidak pernah** dapat mengakses data individu (`checkins`, `pss_results`). Data agregat kelompok hanya ditampilkan jika terdapat minimal 5 responden unik.
- **Dashboard Institusi & Peringatan Kolektif**: pengguna aktif, distribusi lampu (%), rata-rata skor, tren mingguan, perbandingan kelompok, dan peringatan bila lampu merah melewati ambang (default 25%, dapat diatur).
- **Manajemen Kelompok, Pengguna, Direktori Bantuan & Konten**.
- **Laporan Dampak & Audit Log**: perbandingan PSS-10 sebelum vs sesudah 2–4 minggu (agregat), tindak lanjut peringatan dini, jumlah klik bantuan, serta ekspor CSV/PDF.

---

## Langkah Instalasi

1. **Salin konfigurasi environment:**
   ```bash
   cp .env.example .env.local
   ```
   Isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `SUPABASE_SERVICE_ROLE_KEY` dari dashboard project Supabase Anda.

2. **Instal dependensi:**
   ```bash
   npm install
   ```

3. **Jalankan migrasi database di Supabase SQL Editor:**
   Jalankan isi file berikut secara berurutan:
   - `supabase/migrations/001_schema.sql`
   - `supabase/migrations/002_rls_and_aggregates.sql`

4. **Isi data demo (Seed):**
   ```bash
   npm run seed
   ```

5. **Jalankan aplikasi:**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000`.

6. **Jalankan unit test:**
   ```bash
   npm test
   ```

---

## Kredensial Demo (Hasil `npm run seed`)

| Role | Email | Kata Sandi | Keterangan |
| :--- | :--- | :--- | :--- |
| **Admin Institusi** | `admin@sumeleh.demo` | `SumelehAdmin123!` | Universitas Demo Nusantara |
| **User (Mode Sinau)** | `sinau@sumeleh.demo` | `SumelehUser123!` | Fakultas Teknik |
| **User (Mode Makarya)** | `makarya@sumeleh.demo` | `SumelehUser123!` | Divisi Operasional Kampus |
| **Kode Undangan** | `UDN-2026` | — | Untuk onboarding ke institusi demo |
