import { describe, expect, it } from 'vitest';
import { analyzeTataBebanSession, type TataBebanEvent } from '../tata-beban';

describe('analyzeTataBebanSession', () => {
  it('mendeteksi ritme tenang dan mood 4 saat akurasi tinggi & reaksi cepat', () => {
    const events: TataBebanEvent[] = [
      { card: { id: '1', text: 'Tugas', tag: 'Deadline', kind: 'prioritas' }, choice: 'kerjakan', reactionMs: 1100 },
      { card: { id: '2', text: 'Scroll', tag: 'Distraksi', kind: 'lepas' }, choice: 'lepas', reactionMs: 1200 },
      { card: { id: '3', text: 'Ujian', tag: 'Ujian', kind: 'prioritas' }, choice: 'kerjakan', reactionMs: 1000 },
      { card: { id: '4', text: 'Notif', tag: 'Notif', kind: 'lepas' }, choice: 'lepas', reactionMs: 1300 },
    ];
    const res = analyzeTataBebanSession(events);
    expect(res.accuracyPct).toBe(100);
    expect(res.overcommitPct).toBe(0);
    expect(res.tone).toBe('hijau');
    expect(res.estimatedMood).toBe(4);
  });

  it('mendeteksi kecenderungan overcommit saat kartu lepas banyak dikerjakan', () => {
    const events: TataBebanEvent[] = [
      { card: { id: '1', text: 'Tugas', tag: 'Deadline', kind: 'prioritas' }, choice: 'kerjakan', reactionMs: 1200 },
      { card: { id: '2', text: 'Notif', tag: 'Notif', kind: 'lepas' }, choice: 'kerjakan', reactionMs: 1100 },
      { card: { id: '3', text: 'Lembur minor', tag: 'Perfeksionis', kind: 'lepas' }, choice: 'kerjakan', reactionMs: 1200 },
      { card: { id: '4', text: 'Ujian', tag: 'Ujian', kind: 'prioritas' }, choice: 'kerjakan', reactionMs: 1150 },
    ];
    const res = analyzeTataBebanSession(events);
    expect(res.overcommitPct).toBe(100);
    expect(res.tone).toBe('kuning');
    expect(res.estimatedMood).toBe(2);
  });

  it('mendeteksi tanda kelelahan saat banyak kartu timeout', () => {
    const events: TataBebanEvent[] = [
      { card: { id: '1', text: 'Tugas', tag: 'Deadline', kind: 'prioritas' }, choice: 'timeout', reactionMs: 3500 },
      { card: { id: '2', text: 'Scroll', tag: 'Distraksi', kind: 'lepas' }, choice: 'timeout', reactionMs: 3500 },
      { card: { id: '3', text: 'Ujian', tag: 'Ujian', kind: 'prioritas' }, choice: 'kerjakan', reactionMs: 2600 },
    ];
    const res = analyzeTataBebanSession(events);
    expect(res.missedCount).toBe(2);
    expect(res.tone).toBe('merah');
    expect(res.estimatedMood).toBe(2);
  });
});
