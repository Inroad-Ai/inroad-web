import { Fragment } from "react";

import { Badge } from "@/components/ui/Badge";
import { Provenance } from "@/components/ui/Provenance";
import type { ExplorePrimer } from "@/lib/data/explore";
import { ago } from "@/lib/workspace/dates";

/** Turns [1] markers into links to the source list. */
function Cited({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[\d+\])/).map((part, i) => {
        const m = /^\[(\d+)\]$/.exec(part);
        if (!m) return <Fragment key={i}>{part}</Fragment>;
        return (
          <a
            key={i}
            href={`#source-${m[1]}`}
            className="align-super text-2xs text-ink underline underline-offset-2"
            aria-label={`Source ${m[1]}`}
          >
            [{m[1]}]
          </a>
        );
      })}
    </>
  );
}

/** A primer's text, on its own page or in a side panel. Show `PrimerSources` with it. */
export function PrimerArticle({ primer }: { primer: ExplorePrimer }) {
  return (
    <article className="max-w-2xl">
      <p className="mb-5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
        <Badge>Primer</Badge>
        <span>
          {primer.readMinutes} minute read, {primer.sources.length} sources
        </span>
        <Provenance kind="inferred" label="Written by IntroLee" />
        <span>Sources read {ago(primer.readDaysAgo)}</span>
      </p>
      {primer.sections.map((s) => (
        <section key={s.heading} className="mb-6 last:mb-0">
          <h2 className="text-lg font-sans-semibold text-ink">{s.heading}</h2>
          {s.paragraphs.map((p) => (
            <p key={p} className="mt-2 text-base leading-relaxed text-ink">
              <Cited text={p} />
            </p>
          ))}
        </section>
      ))}
    </article>
  );
}
