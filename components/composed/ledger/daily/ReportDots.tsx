"use client";

/** The dot stops short of the edge, so the longest one is still fully in view. */
const FARTHEST = 88;

interface ReportDotsProps {
  bars: { name: string; value: number }[];
  unit: string;
}

export function ReportDots({ bars, unit }: ReportDotsProps) {
  if (bars.length === 0) return <p className="mu">Nobody answered in this time.</p>;
  const most = Math.max(...bars.map((bar) => bar.value));
  return (
    <div className="dot">
      {bars.map((bar) => {
        const at = `${(bar.value / most) * FARTHEST}%`;
        const value = `${bar.value} ${bar.value === 1 ? unit.replace(/^days/, "day") : unit}`;
        return (
          <div
            key={bar.name}
            role="img"
            tabIndex={0}
            aria-label={`${bar.name}: ${value}`}
            data-tip={`${bar.name}: ${value}`}
          >
            <span>{bar.name}</span>
            <i>
              <u style={{ width: at }} />
              <em style={{ left: at }} />
            </i>
            <b>{value}</b>
          </div>
        );
      })}
    </div>
  );
}
