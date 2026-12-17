import {
  SUMELEH_SCORE_WEIGHTS,
  SUMELEH_SCREEN_BASELINE_HOURS,
  SUMELEH_SCREEN_RANGE_HOURS,
  SUMELEH_SLEEP_RANGE_HOURS,
  SUMELEH_SLEEP_TARGET_HOURS,
  SUMELEH_THRESHOLDS,
  SUMELEH_WORKLOAD_MAX,
  type SumelehLevel,
  type UserMode,
} from '@/config/score-config';

export interface CheckinScoreInput {
  mode: UserMode;
  /** Mode Sinau: jumlah deadline tugas/ujian; Mode Makarya: jam rapat + jam lembur minggu ini */
  workloadValue: number;
  /** Jam tidur semalam (0-24) */
  sleepHours: number;
  /** Nilai mood 1 (sangat berat) sampai 5 (sangat tenang) */
  mood: number;
  /** Jam layar di luar kerja/belajar */
  screenHours: number;
}

export interface ScoreFactorBreakdown {
  workload: number; // 0..1
  sleep: number;    // 0..1
  mood: number;     // 0..1
  screen: number;   // 0..1
  weighted: {
    workload: number;
    sleep: number;
    mood: number;
    screen: number;
  };
}

export interface SumelehScoreResult {
  score: number;
  level: SumelehLevel;
  label: string;
  shortTitle: string;
  description: string;
  factors: ScoreFactorBreakdown;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function getLevelFromScore(score: number): SumelehLevel {
  const safeScore = clamp(Math.round(score), 0, 100);
  const found = SUMELEH_THRESHOLDS.find(
    (t) => safeScore >= t.min && safeScore <= t.max
  );
  return found ? found.level : 'merah';
}

export function getThresholdMeta(level: SumelehLevel) {
  return (
    SUMELEH_THRESHOLDS.find((t) => t.level === level) ?? SUMELEH_THRESHOLDS[0]
  );
}

/**
 * Menghitung skor beban Sumeleh (0-100) dan rincian per faktor.
 * Rumus: round(100 * (0.40*beban + 0.25*tidur + 0.25*mood + 0.10*layar))
 */
export function calculateSumelehScore(
  input: CheckinScoreInput
): SumelehScoreResult {
  const maxWorkload =
    input.mode === 'sinau'
      ? SUMELEH_WORKLOAD_MAX.sinau
      : SUMELEH_WORKLOAD_MAX.makarya;

  const safeWorkloadValue = Math.max(0, Number.isFinite(input.workloadValue) ? input.workloadValue : 0);
  const safeSleepHours = clamp(input.sleepHours, 0, 24);
  const safeMood = clamp(input.mood, 1, 5);
  const safeScreenHours = Math.max(0, Number.isFinite(input.screenHours) ? input.screenHours : 0);

  const beban = Math.min(1, safeWorkloadValue / maxWorkload);
  const tidur = clamp(
    (SUMELEH_SLEEP_TARGET_HOURS - safeSleepHours) / SUMELEH_SLEEP_RANGE_HOURS,
    0,
    1
  );
  const moodFactor = clamp((5 - safeMood) / 4, 0, 1);
  const layar = clamp(
    (safeScreenHours - SUMELEH_SCREEN_BASELINE_HOURS) / SUMELEH_SCREEN_RANGE_HOURS,
    0,
    1
  );

  const weightedWorkload = SUMELEH_SCORE_WEIGHTS.workload * beban;
  const weightedSleep = SUMELEH_SCORE_WEIGHTS.sleep * tidur;
  const weightedMood = SUMELEH_SCORE_WEIGHTS.mood * moodFactor;
  const weightedScreen = SUMELEH_SCORE_WEIGHTS.screen * layar;

  const rawScore =
    100 * (weightedWorkload + weightedSleep + weightedMood + weightedScreen);
  const score = clamp(Math.round(rawScore), 0, 100);
  const level = getLevelFromScore(score);
  const meta = getThresholdMeta(level);

  return {
    score,
    level,
    label: meta.label,
    shortTitle: meta.shortTitle,
    description: meta.description,
    factors: {
      workload: Number(beban.toFixed(3)),
      sleep: Number(tidur.toFixed(3)),
      mood: Number(moodFactor.toFixed(3)),
      screen: Number(layar.toFixed(3)),
      weighted: {
        workload: Math.round(100 * weightedWorkload),
        sleep: Math.round(100 * weightedSleep),
        mood: Math.round(100 * weightedMood),
        screen: Math.round(100 * weightedScreen),
      },
    },
  };
}

/**
 * Menghitung skor PSS-10 (Perceived Stress Scale, 10 item skala 0..4).
 * Item bernomor 4, 5, 7, 8 (indeks 3, 4, 6, 7) diskor terbalik (4 - nilai).
 */
export function calculatePss10Score(answers: number[]): {
  totalScore: number;
  category: 'ringan' | 'sedang' | 'tinggi';
  interpretation: string;
} {
  if (!Array.isArray(answers) || answers.length !== 10) {
    throw new Error('Kuesioner PSS-10 harus berisi tepat 10 jawaban.');
  }

  const reversedIndices = new Set([3, 4, 6, 7]);
  let totalScore = 0;

  answers.forEach((raw, idx) => {
    const val = clamp(Math.round(raw), 0, 4);
    totalScore += reversedIndices.has(idx) ? 4 - val : val;
  });

  if (totalScore <= 13) {
    return {
      totalScore,
      category: 'ringan',
      interpretation:
        'Tingkat stres yang dirasakan tergolong ringan. Pertahankan kebiasaan istirahat dan batas harian yang sehat.',
    };
  }
  if (totalScore <= 26) {
    return {
      totalScore,
      category: 'sedang',
      interpretation:
        'Tingkat stres yang dirasakan berada di rentang sedang. Pertimbangkan untuk menjadwalkan jeda teratur dan mengurangi beban yang bisa ditunda.',
    };
  }
  return {
    totalScore,
    category: 'tinggi',
    interpretation:
      'Tingkat stres yang dirasakan cukup tinggi. Tidak apa-apa melambat sejenak—kamu bisa mencoba Rencana Pulih 3 Hari atau berbicara dengan konselor.',
  };
}
