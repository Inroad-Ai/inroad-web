import { Panel } from "@/components/ui/Panel";
import { Provenance } from "@/components/ui/Provenance";
import { TextLink } from "@/components/ui/TextLink";
import type { ExplorePrimer } from "@/lib/data/explore";
import { safeHref } from "@/lib/safe-href";
import { ago } from "@/lib/workspace/dates";

/** The numbered pages a primer was written from. Its [1] marks lead here. */
export function PrimerSources({ sources }: { sources: ExplorePrimer["sources"] }) {
  return (
    <Panel title="Sources">
      <ol className="grid gap-3 text-sm">
        {sources.map((s, i) => {
          const link = safeHref(s.url);
          return (
            <li
              key={`${i}:${s.url}`}
              id={`source-${i + 1}`}
              className="min-w-0 scroll-mt-sticky break-words text-ink-muted"
            >
              [{i + 1}]{" "}
              {link ? (
                <TextLink href={link} external>
                  {s.name}
                </TextLink>
              ) : (
                <span className="text-ink">{s.name}</span>
              )}
              {link ? <span className="block break-all text-xs">{link}</span> : null}
              <span className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                <Provenance kind="public" />
                Read {ago(s.readDaysAgo)}
              </span>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
