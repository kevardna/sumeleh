import { K_ANONYMITY_MIN } from '@/config/score-config';

export interface GroupCheckinSample {
  groupId: string;
  groupName: string;
  userId: string;
  score: number;
  level: 'hijau' | 'kuning' | 'merah';
}

export interface AnonymousGroupAggregate {
  groupId: string;
  groupName: string;
  uniqueUsers: number;
  sufficientData: boolean;
  message: string | null;
  avgScore: number | null;
  greenPct: number | null;
  yellowPct: number | null;
  redPct: number | null;
}

export const INSUFFICIENT_DATA_MESSAGE = 'Data belum cukup untuk ditampilkan';

/**
 * Menerapkan aturan k-anonymity (minimal K_ANONYMITY_MIN = 5 pengguna unik)
 * pada agregasi data kelompok sebelum ditampilkan ke Admin.
 */
export function aggregateGroupWithKAnonymity(
  groupId: string,
  groupName: string,
  samples: Array<Pick<GroupCheckinSample, 'userId' | 'score' | 'level'>>,
  minUsers: number = K_ANONYMITY_MIN
): AnonymousGroupAggregate {
  const uniqueUsers = new Set(samples.map((s) => s.userId)).size;

  if (uniqueUsers < minUsers || samples.length === 0) {
    return {
      groupId,
      groupName,
      uniqueUsers,
      sufficientData: false,
      message: INSUFFICIENT_DATA_MESSAGE,
      avgScore: null,
      greenPct: null,
      yellowPct: null,
      redPct: null,
    };
  }

  const total = samples.length;
  const sumScore = samples.reduce((acc, s) => acc + s.score, 0);
  const greenCount = samples.filter((s) => s.level === 'hijau').length;
  const yellowCount = samples.filter((s) => s.level === 'kuning').length;
  const redCount = samples.filter((s) => s.level === 'merah').length;

  return {
    groupId,
    groupName,
    uniqueUsers,
    sufficientData: true,
    message: null,
    avgScore: Math.round((sumScore / total) * 10) / 10,
    greenPct: Math.round((greenCount / total) * 1000) / 10,
    yellowPct: Math.round((yellowCount / total) * 1000) / 10,
    redPct: Math.round((redCount / total) * 1000) / 10,
  };
}

/**
 * Menentukan apakah peringatan kolektif harus aktif untuk kelompok yang memenuhi k-anonymity.
 */
export function shouldTriggerCollectiveAlert(
  aggregate: AnonymousGroupAggregate,
  thresholdPct: number
): boolean {
  if (!aggregate.sufficientData || aggregate.redPct === null) {
    return false;
  }
  return aggregate.redPct >= thresholdPct;
}
