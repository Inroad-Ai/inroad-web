"use client";

interface Bar {
  name: string;
  label: string;
  /** From 0 to 1. */
  share: number;
}

interface ReportBarsProps {
  bars: Bar[];
  /** Grey bars count things we did not use. */
  grey?: boolean;
}

export function ReportBars({ bars, grey = false }: ReportBarsProps) {
  if (bars.length === 0) return <p className="mu">Nothing to count in this time.</p>;
  const best = Math.max(...bars.map((bar) => bar.share));
  return (
    <div className="skb sm wl">
      {bars.map((bar) => {
        const words = `${bar.name}: ${bar.label}`;
        const tone = grey ? "gy" : bar.share === best && best > 0 ? "" : "lt";
        return (
          <div key={bar.name} role="img" tabIndex={0} aria-label={words} data-tip={words}>
            <span>{bar.name}</span>
            <i>
              <em className={tone} style={{ width: `${Math.max(2, bar.share * 100)}%` }} />
            </i>
            <b>{bar.label}</b>
          </div>
        );
      })}
    </div>
  );
}
