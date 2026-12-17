import { describe, expect, it } from 'vitest';
import {
  aggregateGroupWithKAnonymity,
  INSUFFICIENT_DATA_MESSAGE,
  shouldTriggerCollectiveAlert,
} from '../k-anonymity';

describe('aggregateGroupWithKAnonymity', () => {
  it('menyembunyikan data dan menampilkan pesan jika pengguna unik < 5', () => {
    const samples = [
      { userId: 'u1', score: 80, level: 'merah' as const },
      { userId: 'u1', score: 82, level: 'merah' as const },
      { userId: 'u2', score: 75, level: 'merah' as const },
      { userId: 'u3', score: 60, level: 'kuning' as const },
      { userId: 'u4', score: 30, level: 'hijau' as const },
    ];
    // Total 5 check-in tapi hanya 4 user unik!
    const res = aggregateGroupWithKAnonymity('g1', 'Kelompok Kecil', samples);
    expect(res.sufficientData).toBe(false);
    expect(res.uniqueUsers).toBe(4);
    expect(res.message).toBe(INSUFFICIENT_DATA_MESSAGE);
    expect(res.avgScore).toBeNull();
    expect(res.redPct).toBeNull();
    expect(shouldTriggerCollectiveAlert(res, 25)).toBe(false);
  });

  it('menampilkan agregat anonim jika pengguna unik >= 5', () => {
    const samples = [
      { userId: 'u1', score: 80, level: 'merah' as const },
      { userId: 'u2', score: 70, level: 'merah' as const },
      { userId: 'u3', score: 50, level: 'kuning' as const },
      { userId: 'u4', score: 30, level: 'hijau' as const },
      { userId: 'u5', score: 20, level: 'hijau' as const },
    ];
    const res = aggregateGroupWithKAnonymity('g2', 'Fakultas Teknik', samples);
    expect(res.sufficientData).toBe(true);
    expect(res.uniqueUsers).toBe(5);
    expect(res.message).toBeNull();
    expect(res.avgScore).toBe(50);
    expect(res.redPct).toBe(40);
    expect(res.yellowPct).toBe(20);
    expect(res.greenPct).toBe(40);
    expect(shouldTriggerCollectiveAlert(res, 25)).toBe(true);
    expect(shouldTriggerCollectiveAlert(res, 50)).toBe(false);
  });
});
