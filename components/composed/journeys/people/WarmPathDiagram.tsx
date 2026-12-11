import type { WarmPath } from "@/lib/workspace/types";

const STYLE = {
  Strong: { width: 3, dash: undefined, tone: "text-ink" },
  Medium: { width: 2, dash: undefined, tone: "text-ink-muted" },
  Weak: { width: 1.5, dash: "5 4", tone: "text-ink-faint" },
} as const;

/** You on the left, them on the right, each warm path as a line through the person who connects you. */
export function WarmPathDiagram({
  paths,
  you = "You",
  them,
}: {
  paths: WarmPath[];
  you?: string;
  them: string;
}) {
  const gap = 64;
  const height = Math.max(120, paths.length * gap + 32);
  const mid = height / 2;
  const ys = paths.map((_, i) => 16 + gap / 2 + i * gap);
  const summary = paths.map((p) => `${p.strength} path through ${p.viaName}`).join(". ");

  return (
    <svg
      viewBox={`0 0 560 ${height}`}
      role="img"
      aria-label={`Warm paths from you to ${them}. ${summary}`}
      className="h-auto w-full max-w-xl text-ink"
    >
      {paths.map((p, i) => {
        const s = STYLE[p.strength];
        return (
          <g key={p.viaName} className={s.tone}>
            <path
              d={`M 70 ${mid} C 170 ${mid}, 190 ${ys[i]}, 280 ${ys[i]} S 390 ${mid}, 490 ${mid}`}
              fill="none"
              stroke="currentColor"
              strokeWidth={s.width}
              strokeDasharray={s.dash}
            />
            <circle cx={280} cy={ys[i]} r={7} fill="currentColor" />
            <text
              x={280}
              y={ys[i] + 24}
              textAnchor="middle"
              fontSize={12}
              fill="currentColor"
              className="text-ink"
            >
              {p.viaName}
            </text>
            <text x={280} y={ys[i] - 12} textAnchor="middle" fontSize={11} fill="currentColor">
              {p.strength}
            </text>
          </g>
        );
      })}
      <g className="text-ink">
        <circle cx={60} cy={mid} r={12} fill="currentColor" />
        <text x={60} y={mid + 30} textAnchor="middle" fontSize={12} fill="currentColor">
          {you}
        </text>
        <circle cx={500} cy={mid} r={12} fill="currentColor" />
        <text x={500} y={mid + 30} textAnchor="middle" fontSize={12} fill="currentColor">
          {them.split(" ")[0]}
        </text>
      </g>
    </svg>
  );
}
