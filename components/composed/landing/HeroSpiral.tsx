/** Logarithmic spiral arms turning slowly behind the hero, with light running
 * inward along them. Decoration only. */
const CENTER = 800;
const ARMS = 12;
const TURNS = 0.62;
const INNER = 90;
const OUTER = 790;
const STEPS = 70;

function point(arm: number, t: number) {
  const radius = INNER * Math.pow(OUTER / INNER, t);
  const angle = (arm / ARMS) * Math.PI * 2 + t * TURNS * Math.PI * 2;
  /* Rounded so the server and the browser write the same markup. */
  return {
    x: (CENTER + radius * Math.cos(angle)).toFixed(1),
    y: (CENTER + radius * Math.sin(angle)).toFixed(1),
  };
}

/** Drawn from the rim to the middle, so a travelling dash moves inward. */
const PATHS = Array.from({ length: ARMS }, (_, arm) =>
  Array.from({ length: STEPS + 1 }, (_, step) => {
    const { x, y } = point(arm, 1 - step / STEPS);
    return `${step === 0 ? "M" : "L"}${x} ${y}`;
  }).join(""),
);

const DOTS = Array.from({ length: ARMS * 3 }, (_, index) => ({
  ...point(index % ARMS, 0.66 + ((index * 7) % 19) / 60),
  r: 2 + (index % 3),
}));

export function HeroSpiral() {
  return (
    <div className="lp-spiral" aria-hidden="true">
      <svg viewBox={`0 0 ${CENTER * 2} ${CENTER * 2}`}>
        {PATHS.map((d, arm) => (
          <g key={arm}>
            <path className="lp-arm" d={d} />
            <path
              className="lp-spark"
              d={d}
              pathLength={100}
              style={{ animationDelay: `${-(((arm * 3) % ARMS) * 0.9)}s` }}
            />
          </g>
        ))}
        {DOTS.map((dot, index) => (
          <circle key={index} className="lp-speck" cx={dot.x} cy={dot.y} r={dot.r} />
        ))}
      </svg>
    </div>
  );
}
