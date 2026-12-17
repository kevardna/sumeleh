import type { UserMode } from '@/config/score-config';

export type CardKind = 'prioritas' | 'lepas';
export type PlayerChoice = 'kerjakan' | 'lepas' | 'timeout';

export interface TataBebanCard {
  id: string;
  text: string;
  tag: string;
  kind: CardKind;
}

export interface TataBebanEvent {
  card: TataBebanCard;
  choice: PlayerChoice;
  reactionMs: number;
}

export interface TataBebanAnalysis {
  totalCards: number;
  accuracyPct: number;
  overcommitPct: number;
  avgReactionSec: number;
  missedCount: number;
  estimatedMood: 1 | 2 | 3 | 4 | 5;
  stateTitle: string;
  insight: string;
  tone: 'hijau' | 'kuning' | 'merah';
}

const SINAU_CARDS: Omit<TataBebanCard, 'id'>[] = [
  { text: 'Kumpul tugas wajib malam ini', tag: 'Deadline', kind: 'prioritas' },
  { text: 'Ujian tengah semester besok pagi', tag: 'Ujian', kind: 'prioritas' },
  { text: 'Revisi bagian inti laporan', tag: 'Tugas', kind: 'prioritas' },
  { text: 'Latihan presentasi kelompok', tag: 'Kelompok', kind: 'prioritas' },
  { text: 'Catat poin penting materi hari ini', tag: 'Belajar', kind: 'prioritas' },
  { text: 'Scroll media sosial tanpa henti', tag: 'Distraksi', kind: 'lepas' },
  { text: 'Notif grup tidak mendesak', tag: 'Notifikasi', kind: 'lepas' },
  { text: 'Ganti warna font slide berkali-kali', tag: 'Perfeksionis', kind: 'lepas' },
  { text: 'Bandingkan progres dengan teman', tag: 'Beban Pikiran', kind: 'lepas' },
  { text: 'Daftar kepanitiaan ke-4 bulan ini', tag: 'Terlalu Padat', kind: 'lepas' },
  { text: 'Tugas yang masih 2 minggu lagi', tag: 'Bisa Tunda', kind: 'lepas' },
];

const MAKARYA_CARDS: Omit<TataBebanCard, 'id'>[] = [
  { text: 'Selesaikan laporan utama hari ini', tag: 'Prioritas', kind: 'prioritas' },
  { text: 'Koordinasi kendala proyek inti', tag: 'Tim', kind: 'prioritas' },
  { text: 'Tinjau keputusan penting klien', tag: 'Target', kind: 'prioritas' },
  { text: 'Siapkan bahan rapat utama besok', tag: 'Persiapan', kind: 'prioritas' },
  { text: 'Tutup tiket pekerjaan mendesak', tag: 'Fokus', kind: 'prioritas' },
  { text: 'Ikut rapat tanpa agenda jelas', tag: 'Rapat', kind: 'lepas' },
  { text: 'Balas chat kerja pukul 22.00', tag: 'Luar Jam', kind: 'lepas' },
  { text: 'Cek kotak masuk tiap 3 menit', tag: 'Distraksi', kind: 'lepas' },
  { text: 'Ambil pekerjaan di luar porsi', tag: 'Overcommit', kind: 'lepas' },
  { text: 'Lembur untuk detail sangat kecil', tag: 'Perfeksionis', kind: 'lepas' },
  { text: 'Notif grup santai saat fokus', tag: 'Notifikasi', kind: 'lepas' },
];

export function buildTataBebanDeck(mode: UserMode, count = 16): TataBebanCard[] {
  const source = mode === 'sinau' ? SINAU_CARDS : MAKARYA_CARDS;
  const deck: TataBebanCard[] = [];

  for (let i = 0; i < count; i++) {
    const item = source[Math.floor(Math.random() * source.length)];
    deck.push({ ...item, id: `${mode}-${i}-${Math.random().toString(36).slice(2, 6)}` });
  }
  return deck;
}

/**
 * Menganalisis pola pilah kartu untuk memperkirakan kondisi beban kognitif
 * dan kecenderungan menumpuk beban secara tidak langsung.
 */
export function analyzeTataBebanSession(
  events: TataBebanEvent[]
): TataBebanAnalysis {
  if (events.length === 0) {
    return {
      totalCards: 0,
      accuracyPct: 0,
      overcommitPct: 0,
      avgReactionSec: 0,
      missedCount: 0,
      estimatedMood: 3,
      stateTitle: 'Belum Cukup Putaran',
      insight: 'Coba mainkan beberapa kartu lagi untuk melihat ritme kondisimu.',
      tone: 'kuning',
    };
  }

  let correct = 0;
  let releasableCount = 0;
  let overcommittedCount = 0;
  let missedCount = 0;
  let reactionSum = 0;
  let answeredCount = 0;

  for (const ev of events) {
    if (ev.choice === 'timeout') {
      missedCount += 1;
    } else {
      reactionSum += ev.reactionMs;
      answeredCount += 1;
    }

    if (ev.card.kind === 'lepas') {
      releasableCount += 1;
      if (ev.choice === 'kerjakan') overcommittedCount += 1;
      if (ev.choice === 'lepas') correct += 1;
    } else {
      if (ev.choice === 'kerjakan') correct += 1;
    }
  }

  const totalCards = events.length;
  const accuracyPct = Math.round((correct / totalCards) * 100);
  const overcommitPct =
    releasableCount > 0
      ? Math.round((overcommittedCount / releasableCount) * 100)
      : 0;
  const avgReactionMs = answeredCount > 0 ? reactionSum / answeredCount : 3000;
  const avgReactionSec = Number((avgReactionMs / 1000).toFixed(2));
  const missedRate = missedCount / totalCards;

  // Pemetaan kondisi yang hangat & non-diagnostik
  if (missedRate >= 0.3 || (avgReactionMs >= 2300 && accuracyPct < 65)) {
    return {
      totalCards,
      accuracyPct,
      overcommitPct,
      avgReactionSec,
      missedCount,
      estimatedMood: 2,
      stateTitle: 'Tanda Kelelahan — Saatnya Melambat',
      insight:
        'Tempomu terlihat mulai melambat dan beberapa kartu terlewat. Bisa jadi energimu sedang terkuras—tidak apa-apa mengambil jeda pendek sebelum lanjut.',
      tone: 'merah',
    };
  }

  if (overcommitPct >= 45) {
    return {
      totalCards,
      accuracyPct,
      overcommitPct,
      avgReactionSec,
      missedCount,
      estimatedMood: 2,
      stateTitle: 'Cenderung Memikul Terlalu Banyak',
      insight:
        'Kamu mengambil cukup banyak hal yang sebenarnya bisa ditunda atau dilepas. Ingat, tidak semua hal harus selesai hari ini agar hidup tetap sumeleh.',
      tone: 'kuning',
    };
  }

  if (accuracyPct >= 75 && avgReactionMs < 1900 && missedRate < 0.15) {
    return {
      totalCards,
      accuracyPct,
      overcommitPct,
      avgReactionSec,
      missedCount,
      estimatedMood: 4,
      stateTitle: 'Pikiran Jernih & Ritme Tenang',
      insight:
        'Kamu bisa memilah prioritas dan melepaskan gangguan dengan cukup tenang. Pertahankan jeda istirahatmu hari ini.',
      tone: 'hijau',
    };
  }

  return {
    totalCards,
    accuracyPct,
    overcommitPct,
    avgReactionSec,
    missedCount,
    estimatedMood: 3,
    stateTitle: 'Cukup Terkendali, Mulai Terasa Padat',
    insight:
      'Ritmemu masih terjaga, meski sedikit goyah saat tempo makin cepat. Sempatkan istirahat mata atau tarik napas sejenak di sela aktivitas.',
    tone: 'kuning',
  };
}
