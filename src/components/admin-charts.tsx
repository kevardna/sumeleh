'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';

export function AdminWeeklyTrendChart({
  data,
}: {
  data: Array<{ week_label: string; avg_score: number | null; sufficient_data: boolean }>;
}) {
  const validData = data.filter((d) => d.sufficient_data && d.avg_score !== null);

  if (validData.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-[var(--border-soft)] bg-[var(--bg-page)] p-4 text-center text-sm text-[var(--text-muted)]">
        Data belum cukup untuk ditampilkan (minimal 5 responden unik per minggu).
      </div>
    );
  }

  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={validData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-soft)" />
          <XAxis
            dataKey="week_label"
            tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
            axisLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-soft)',
              borderRadius: '12px',
              fontSize: '12px',
            }}
            formatter={(value: number) => [`${value} / 100`, 'Rata-rata Skor']}
          />
          <Line
            type="monotone"
            dataKey="avg_score"
            stroke="#2B3F78"
            strokeWidth={3}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PssImpactChart({
  beforeAvg,
  afterAvg,
}: {
  beforeAvg: number;
  afterAvg: number;
}) {
  const data = [
    { tahap: 'Awal (Sebelum)', skor: beforeAvg },
    { tahap: 'Terbaru (2–4 Minggu)', skor: afterAvg },
  ];

  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-soft)" />
          <XAxis
            dataKey="tahap"
            tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
            axisLine={false}
          />
          <YAxis
            domain={[0, 40]}
            tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-soft)',
              borderRadius: '12px',
              fontSize: '12px',
            }}
            formatter={(value: number) => [`${value} / 40`, 'Rata-rata PSS-10']}
          />
          <Bar dataKey="skor" fill="#3F8F6B" radius={[8, 8, 0, 0]} barSize={56} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
