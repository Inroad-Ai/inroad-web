/** The four stops, on the same zigzag as the Folded Road mark. */
const STOPS = [
  { x: 20, y: 228, label: "Describe", detail: "What you sell or want", at: [3, 262], end: false },
  { x: 180, y: 136, label: "Research", detail: "Pages read and cited", at: [152, 86], end: false },
  {
    x: 336,
    y: 202,
    label: "Draft",
    detail: "An email with the reason",
    at: [296, 240],
    end: false,
  },
  { x: 496, y: 40, label: "Approve", detail: "You give the yes", at: [470, 36], end: true },
];

const ROUTE = STOPS.map((stop, index) => `${index === 0 ? "M" : "L"}${stop.x} ${stop.y}`).join("");

export function AuthRoad() {
  return (
    <>
      <ol className="sr-only">
        {STOPS.map((stop) => (
          <li key={stop.label}>
            {stop.label}: {stop.detail}
          </li>
        ))}
      </ol>
      <svg viewBox="0 0 520 300" aria-hidden className="w-full overflow-visible">
        <path
          d={ROUTE}
          strokeWidth="16"
          strokeLinejoin="round"
          className="fill-none stroke-on-ink/30"
        />
        <path
          d={ROUTE}
          pathLength={100}
          strokeWidth="2"
          strokeDasharray="100"
          className="animate-draw-route fill-none stroke-on-ink"
        />
        {STOPS.map((stop, index) => {
          const last = index === STOPS.length - 1;
          return (
            <g key={stop.label}>
              <circle
                cx={stop.x}
                cy={stop.y}
                r="17"
                strokeWidth="1.5"
                className={`stroke-on-ink ${last ? "fill-on-ink" : "fill-accent"}`}
              />
              <text
                x={stop.x}
                y={stop.y + 4.5}
                textAnchor="middle"
                className={`font-mono text-sm ${last ? "fill-accent" : "fill-on-ink"}`}
              >
                {index + 1}
              </text>
              <g textAnchor={stop.end ? "end" : "start"}>
                <text
                  x={stop.at[0]}
                  y={stop.at[1]}
                  className="fill-on-ink text-base font-sans-semibold"
                >
                  {stop.label}
                </text>
                <text x={stop.at[0]} y={stop.at[1] + 20} className="fill-on-ink text-sm">
                  {stop.detail}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    </>
  );
}
