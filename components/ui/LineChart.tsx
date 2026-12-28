"use client";

import {
  CartesianGrid,
  Line,
  LineChart as Chart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const ink = "rgb(var(--color-ink-muted))";
const tick = { fill: ink, fontSize: 12 };

/** Lines over time or any order. The caller names the series and gives the figures as text. */
export function LineChart({
  rows,
  series,
  format,
}: {
  rows: ({ at: number; label: string } & Record<string, string | number | null>)[];
  series: { key: string; name: string }[];
  format: (value: number) => string;
}) {
  const figures = rows.flatMap((r) => series.map((s) => r[s.key]));
  const longest = Math.max(
    ...figures.map((v) => (typeof v === "number" ? format(Math.round(v)).length : 0)),
  );
  return (
    <div aria-hidden className="h-chart">
      <ResponsiveContainer>
        <Chart data={rows} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="rgb(var(--color-line))" />
          <XAxis
            dataKey="at"
            tickFormatter={(at: number) => rows[at]?.label ?? ""}
            tick={tick}
            tickLine={false}
            axisLine={{ stroke: "rgb(var(--color-line-strong))" }}
            minTickGap={16}
          />
          <YAxis
            tick={tick}
            tickLine={false}
            axisLine={false}
            width={longest * 8 + 16}
            tickFormatter={format}
          />
          <Tooltip
            labelFormatter={(at: number) => rows[at]?.label ?? ""}
            formatter={(value: number, name: string) => [format(value), name]}
            contentStyle={{
              border: 0,
              borderRadius: "var(--radius-md)",
              boxShadow: "var(--shadow-pop)",
              color: "rgb(var(--color-ink))",
              fontSize: 12,
            }}
            itemStyle={{ color: "rgb(var(--color-ink))" }}
          />
          {series.map((s, i) => (
            <Line
              key={s.key}
              dataKey={s.key}
              name={s.name}
              stroke={`rgb(var(--color-chart-${i + 1}))`}
              strokeWidth={2}
              dot={{ r: 4, strokeWidth: 0, fill: `rgb(var(--color-chart-${i + 1}))` }}
              isAnimationActive={false}
            />
          ))}
        </Chart>
      </ResponsiveContainer>
    </div>
  );
}
