/**
 * Konfigurasi terpusat untuk perhitungan skor beban Sumeleh dan aturan privasi.
 * Ubah bobot atau ambang di sini untuk kalibrasi tanpa menyentuh logika inti.
 */

export const SUMELEH_SCORE_WEIGHTS = {
  workload: 0.40, // beban (deadline untuk Sinau, jam rapat+lembur untuk Makarya)
  sleep: 0.25,    // jam tidur
  mood: 0.25,     // nilai mood (1-5)
  screen: 0.10,   // jam layar di luar kerja/belajar
} as const;

export const SUMELEH_WORKLOAD_MAX = {
  sinau: 8,    // jumlah deadline tugas/ujian acuan maksimal
  makarya: 25, // jam rapat + lembur mingguan acuan maksimal
} as const;

export const SUMELEH_SLEEP_TARGET_HOURS = 8;
export const SUMELEH_SLEEP_RANGE_HOURS = 4;

export const SUMELEH_SCREEN_BASELINE_HOURS = 3;
export const SUMELEH_SCREEN_RANGE_HOURS = 7;

export type SumelehLevel = 'hijau' | 'kuning' | 'merah';
export type UserMode = 'sinau' | 'makarya';

export const SUMELEH_THRESHOLDS: ReadonlyArray<{
  level: SumelehLevel;
  min: number;
  max: number;
  label: string;
  shortTitle: string;
  description: string;
}> = [
  {
    level: 'hijau',
    min: 0,
    max: 39,
    label: 'Lampu Hijau — Tenang & Terkendali',
    shortTitle: 'Sumeleh',
    description:
      'Ritmemu saat ini cukup seimbang. Pertahankan jeda istirahat dan pola tidurmu.',
  },
  {
    level: 'kuning',
    min: 40,
    max: 69,
    label: 'Lampu Kuning — Mulai Menumpuk',
    shortTitle: 'Waspada Ringan',
    description:
      'Beban mulai terasa padat. Ini waktu yang tepat untuk mengambil jeda pendek dan memilah prioritas.',
  },
  {
    level: 'merah',
    min: 70,
    max: 100,
    label: 'Lampu Merah — Perlu Jeda & Dukungan',
    shortTitle: 'Beban Tinggi',
    description:
      'Bebanmu sedang sangat berat. Kamu tidak harus memikul semuanya sendirian—mulailah dari langkah kecil hari ini.',
  },
] as const;

/**
 * Aturan k-anonymity minimum untuk agregat admin institusi.
 * Data kelompok atau institusi tidak ditampilkan jika responden unik < K_ANONYMITY_MIN.
 */
export const K_ANONYMITY_MIN = 5;

/**
 * Ambang default persentase lampu merah untuk peringatan kolektif institusi (%).
 */
export const DEFAULT_COLLECTIVE_ALERT_THRESHOLD = 25;
