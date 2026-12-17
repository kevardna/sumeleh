import { describe, expect, it } from 'vitest';
import {
  calculatePss10Score,
  calculateSumelehScore,
  getLevelFromScore,
} from '../sumeleh-score';

describe('calculateSumelehScore', () => {
  it('menghasilkan skor 0 (hijau) saat semua faktor optimal pada Mode Sinau', () => {
    const res = calculateSumelehScore({
      mode: 'sinau',
      workloadValue: 0,
      sleepHours: 8,
      mood: 5,
      screenHours: 3,
    });
    expect(res.score).toBe(0);
    expect(res.level).toBe('hijau');
  });

  it('menghasilkan skor 100 (merah) saat semua faktor maksimal pada Mode Makarya', () => {
    const res = calculateSumelehScore({
      mode: 'makarya',
      workloadValue: 30, // > 25 di-clamp ke 1
      sleepHours: 2,     // (8-2)/4 = 1.5 -> clamp 1
      mood: 1,           // (5-1)/4 = 1
      screenHours: 12,   // (12-3)/7 > 1 -> clamp 1
    });
    expect(res.score).toBe(100);
    expect(res.level).toBe('merah');
  });

  it('menghitung bobot campuran sesuai rumus pada Mode Sinau', () => {
    // beban = 4/8 = 0.5 -> 20
    // tidur = (8-6)/4 = 0.5 -> 12.5
    // mood = (5-3)/4 = 0.5 -> 12.5
    // layar = (6.5-3)/7 = 0.5 -> 5
    // total = 50 -> kuning
    const res = calculateSumelehScore({
      mode: 'sinau',
      workloadValue: 4,
      sleepHours: 6,
      mood: 3,
      screenHours: 6.5,
    });
    expect(res.score).toBe(50);
    expect(res.level).toBe('kuning');
  });

  it('memetakan ambang batas 39 (hijau), 40 (kuning), 69 (kuning), 70 (merah)', () => {
    expect(getLevelFromScore(0)).toBe('hijau');
    expect(getLevelFromScore(39)).toBe('hijau');
    expect(getLevelFromScore(40)).toBe('kuning');
    expect(getLevelFromScore(69)).toBe('kuning');
    expect(getLevelFromScore(70)).toBe('merah');
    expect(getLevelFromScore(100)).toBe('merah');
  });

  it('menangani input negatif dan nilai ekstrem dengan aman', () => {
    const res = calculateSumelehScore({
      mode: 'makarya',
      workloadValue: -5,
      sleepHours: 12,
      mood: 6,
      screenHours: 0,
    });
    expect(res.score).toBe(0);
    expect(res.level).toBe('hijau');
  });
});

describe('calculatePss10Score', () => {
  it('membalik skor pada item 4, 5, 7, 8 (indeks 3, 4, 6, 7)', () => {
    // Semua jawaban 4:
    // 6 item normal = 6*4 = 24
    // 4 item terbalik = 4*(4-4) = 0
    // Total = 24 (sedang)
    const res = calculatePss10Score([4, 4, 4, 4, 4, 4, 4, 4, 4, 4]);
    expect(res.totalScore).toBe(24);
    expect(res.category).toBe('sedang');
  });

  it('mengklasifikasikan skor ringan, sedang, dan tinggi dengan benar', () => {
    expect(calculatePss10Score([0, 0, 0, 4, 4, 0, 4, 4, 0, 0]).totalScore).toBe(0);
    expect(calculatePss10Score([0, 0, 0, 4, 4, 0, 4, 4, 0, 0]).category).toBe('ringan');
    expect(calculatePss10Score([4, 4, 4, 0, 0, 4, 0, 0, 4, 4]).totalScore).toBe(40);
    expect(calculatePss10Score([4, 4, 4, 0, 0, 4, 0, 0, 4, 4]).category).toBe('tinggi');
  });
});
