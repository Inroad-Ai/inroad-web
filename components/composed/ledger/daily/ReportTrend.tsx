"use client";

import type { RangeReport } from "@/lib/ledger/reports-range";
import type { PipelineData } from "@/lib/ledger/types";

const TALLEST = 130;

interface ReportTrendProps {
  trend: PipelineData["report"]["trend"];
  points: RangeReport["points"];
}

/** Two bars for each week, with the numbers on top. Press Tab to walk from bar to bar. */
export function ReportTrend({ trend, points }: ReportTrendProps) {
  const top = Math.max(1, ...points.map((point) => point.first));
  return (
    <>
      <div className="vb">
        {points.map((point) => {
          const words = `${point.label}: ${point.first} ${trend.firstName.toLowerCase()}, ${point.second} ${trend.secondName}`;
          return (
            <div key={point.label} role="img" tabIndex={0} aria-label={words} data-tip={words}>
              <span className="vbs">
                <i className="a" style={{ height: (point.first / top) * TALLEST }}>
                  <b>{point.first || ""}</b>
                </i>
                <i style={{ height: (point.second / top) * TALLEST }}>
                  <b>{point.second || ""}</b>
                </i>
              </span>
              <small>{point.label}</small>
            </div>
          );
        })}
      </div>
      <div className="lgd">
        <span>
          <i className="lg1" />
          {trend.firstName}
        </span>
        <span>
          <i className="lg2" />
          {trend.secondName}
        </span>
      </div>
    </>
  );
}
