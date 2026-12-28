"use client";

import { Cell, Pie, PieChart as Chart, ResponsiveContainer } from "recharts";

/** Parts of a whole. The caller lists each name and figure beside it, in the same colours. */
export function PieChart({ values }: { values: number[] }) {
  return (
    <div aria-hidden className="h-chart">
      <ResponsiveContainer>
        <Chart>
          <Pie
            data={values.map((value) => ({ value }))}
            dataKey="value"
            outerRadius="95%"
            startAngle={90}
            endAngle={-270}
            stroke="rgb(var(--color-surface))"
            strokeWidth={2}
            isAnimationActive={false}
          >
            {values.map((_, i) => (
              <Cell key={i} fill={`rgb(var(--color-chart-${i + 1}))`} />
            ))}
          </Pie>
        </Chart>
      </ResponsiveContainer>
    </div>
  );
}
