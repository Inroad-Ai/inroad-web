"use client";

import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import { useExploreCounts } from "@/lib/data/explore";
import { formatDay } from "@/lib/format";
import { countChanges } from "@/lib/explore/market-map";

/** How the whole market moved since the count before. Shows nothing until
 * there are two counts to compare. */
export function MarketChanges({ slug }: { slug: string }) {
  const state = useExploreCounts(slug);
  if (state.status === "error")
    return (
      <Notice boxed>
        We could not load what changed.{" "}
        <button type="button" className="underline underline-offset-4" onClick={state.reload}>
          Try again
        </button>
      </Notice>
    );
  if (state.status !== "ready" || !state.data?.previous) return null;
  const { current, previous } = state.data;
  const changes = countChanges(current, previous);
  return (
    <Panel title={`Whole market since ${formatDay(previous.readOn)}`}>
      {changes.length > 0 ? (
        <ul className="text-sm">
          {changes.map(({ label, now, before }) => (
            <li key={label} className="border-t border-line py-2.5 first:border-t-0">
              <span className="block font-sans-semibold text-ink">{label}</span>
              <span className="text-ink-muted">
                {now.toLocaleString("en-US")}, {now > before ? "up" : "down"} from{" "}
                {before.toLocaleString("en-US")}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-muted">Our counts are the same as last time.</p>
      )}
    </Panel>
  );
}
