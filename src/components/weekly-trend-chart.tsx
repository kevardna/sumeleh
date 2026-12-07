'use client';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export interface TrendPoint {
  label: string;
  score: number;
}

export function WeeklyTrendChart({
  data,
  emptyText = 'Belum ada cukup data untuk menampilkan grafik tren.',
}: {
  data: TrendPoint[];
  emptyText?: string;
}) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-[var(--border-soft)] bg-[var(--bg-page)] p-4 text-center text-sm text-[var(--text-muted)]">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="h-56 w-full" aria-label="Grafik tren skor beban">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="sumelehScoreGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2B3F78" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#2B3F78" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-soft)" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-soft)',
              borderRadius: '12px',
              fontSize: '12px',
            }}
            formatter={(value: number) => [`${value} / 100`, 'Skor Beban']}
          />
          <Area
            type="monotone"
            dataKey="score"
            stroke="#2B3F78"
            strokeWidth={2.5}
            fill="url(#sumelehScoreGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
