import type { SiteStat } from "@/lib/ledger/own-site";

const ROUND = 119.4;

export function SiteStats({ stats }: { stats: SiteStat[] }) {
  return (
    <div className="wst">
      {stats.map((stat) => (
        <div key={stat.name}>
          <svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true">
            <circle className="wst-way" cx="23" cy="23" r="19" />
            <circle
              className={stat.share === 1 ? "wst-all" : "wst-part"}
              cx="23"
              cy="23"
              r="19"
              strokeDasharray={`${ROUND * stat.share} 200`}
              transform="rotate(-90 23 23)"
            />
          </svg>
          <span>
            <small>{stat.name}</small>
            <b>{stat.value}</b>
          </span>
        </div>
      ))}
    </div>
  );
}
