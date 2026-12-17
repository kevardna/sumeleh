import { createClient } from '@/lib/supabase/server';
import { WeeklyTrendChart } from '@/components/weekly-trend-chart';
import type { Checkin } from '@/types/database';

export default async function RiwayatPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data } = await supabase
    .from('checkins')
    .select('*')
    .eq('user_id', user!.id)
    .order('date', { ascending: false })
    .limit(28);

  const checkins = (data as Checkin[]) ?? [];

  // Agregasi rata-rata mingguan pribadi
  const weeklyMap = new Map<string, number[]>();
  [...checkins].reverse().forEach((c) => {
    const d = new Date(c.date);
    const weekStart = new Date(d);
    weekStart.setDate(d.getDate() - d.getDay());
    const key = weekStart.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
    });
    const list = weeklyMap.get(key) ?? [];
    list.push(c.score);
    weeklyMap.set(key, list);
  });

  const weeklyTrend = Array.from(weeklyMap.entries()).map(([label, scores]) => ({
    label: `Mg ${label}`,
    score: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">
          Riwayat &amp; Tren Mingguan
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Catatan check-in pribadimu selama 4 minggu terakhir.
        </p>
      </div>

      <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
        <h2 className="mb-4 font-heading text-xl font-semibold">
          Rata-rata Skor Mingguan
        </h2>
        <WeeklyTrendChart data={weeklyTrend} />
      </section>

      <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
        <h2 className="mb-4 font-heading text-xl font-semibold">
          Daftar Check-in
        </h2>

        {checkins.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            Belum ada catatan check-in. Mulailah dari menu Cek Rasa 10 Detik.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-soft)] text-xs text-[var(--text-muted)]">
                  <th className="py-2.5 pr-4">Tanggal</th>
                  <th className="py-2.5 pr-4">Skor</th>
                  <th className="py-2.5 pr-4">Lampu</th>
                  <th className="py-2.5 pr-4">Tidur</th>
                  <th className="py-2.5 pr-4">Mood</th>
                  <th className="py-2.5">Layar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-soft)]">
                {checkins.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 pr-4 font-medium">
                      {new Date(c.date).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3 pr-4 font-semibold">{c.score}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          c.level === 'hijau'
                            ? 'bg-[#3F8F6B]/15 text-[#2D6E51] dark:text-[#6EE0AA]'
                            : c.level === 'kuning'
                            ? 'bg-[#D9A31C]/15 text-[#946C08] dark:text-[#F5C84C]'
                            : 'bg-[#C4503C]/15 text-[#9E3928] dark:text-[#F28B79]'
                        }`}
                      >
                        {c.level}
                      </span>
                    </td>
                    <td className="py-3 pr-4">{c.sleep_hours} jam</td>
                    <td className="py-3 pr-4">{c.mood} / 5</td>
                    <td className="py-3">{c.screen_hours} jam</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
