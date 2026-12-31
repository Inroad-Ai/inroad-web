import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";
import type { WorkHistoryItem } from "@/lib/api-client/client";
import { agoText } from "@/lib/data/meet-people-view";
import { foundLinks, itemTook, openWork } from "@/lib/work/history";
import { workResult, workTitle } from "@/lib/work/work";

/** Who or what a run found, each a link to its own page. */
export function FoundNames({ item }: { item: WorkHistoryItem }) {
  const { shown, more } = foundLinks(item);
  const all = openWork(item);
  if (!shown.length) return null;
  return (
    <p className="break-words text-sm text-ink">
      {shown.map((found, index) => (
        <span key={found.href ?? found.name}>
          {index > 0 ? ", " : ""}
          {found.href ? <TextLink href={found.href}>{found.name}</TextLink> : found.name}
        </span>
      ))}
      {more > 0 && all ? (
        <>
          {" "}
          and <TextLink href={all.href}>{more} more</TextLink>
        </>
      ) : null}
    </p>
  );
}

export function ResultBadge({ item }: { item: WorkHistoryItem }) {
  if (item.status === "failed") return <Badge tone="warning">Did not finish</Badge>;
  return <Badge tone={item.found === 0 ? "neutral" : "success"}>{workResult(item)}</Badge>;
}

/** One finished run with everything it found, so nothing has to be opened to see it. */
export function WorkRow({ item }: { item: WorkHistoryItem }) {
  // The names already lead to what it found.
  const open = item.first_found?.length ? null : openWork(item);
  const took = itemTook(item);
  const when = agoText(item.finished_at ?? item.started_at);
  return (
    <li className="flex flex-wrap items-start gap-x-4 gap-y-3 px-5 py-4">
      <div className="grid min-w-0 flex-1 basis-64 gap-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className="text-sm font-sans-semibold text-ink">{workTitle(item)}</h3>
          <ResultBadge item={item} />
        </div>
        {item.looked_for ? <p className="text-sm text-ink-muted">{item.looked_for}</p> : null}
        {item.status === "failed" ? (
          <p className="text-sm text-ink">{workResult(item)}</p>
        ) : (
          <FoundNames item={item} />
        )}
        <p className="text-xs text-ink-muted">
          {[when, took && `took ${took}`].filter(Boolean).join(" · ")}
        </p>
      </div>
      {open ? (
        <Button size="sm" variant="quiet" href={open.href}>
          {open.label}
        </Button>
      ) : null}
    </li>
  );
}
