/**
 * Konfigurasi terpusat untuk Initial Preloader dan Global Page Transition.
 * Ubah angka di bawah ini untuk menyesuaikan durasi atau batas waktu aman.
 */
export const LOADING_CONFIG = {
  initial: {
    /** Durasi minimal preloader tampil agar transisi tidak terasa berkedip (ms) */
    minDurationMs: 3000,
    /** Durasi animasi fade-out saat preloader menghilang (ms) */
    fadeOutMs: 480,
    /** Batas waktu aman (anti-stuck) jika event load tertunda (ms) */
    fallbackTimeoutMs: 6000,
  },
  transition: {
    /** Jeda sebelum overlay muncul (0 ms agar langsung tampil saat klik navigasi) */
    showDelayMs: 0,
    /** Durasi minimal overlay tampil saat load terlalu cepat (ms) */
    minVisibleMs: 750,
    /** Durasi animasi fade-out overlay transisi (ms) */
    fadeOutMs: 260,
    /** Batas waktu aman (anti-stuck) jika perpindahan rute gagal atau tertunda (ms) */
    fallbackTimeoutMs: 5500,
  },
} as const;
