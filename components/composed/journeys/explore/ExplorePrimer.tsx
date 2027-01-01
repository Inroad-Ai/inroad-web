"use client";

import { Fragment } from "react";

import { RecordPage } from "@/components/composed/screen/RecordPage";
import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { PageSkeleton } from "@/components/composed/screen/Skeletons";
import { useAsk } from "@/components/composed/ask/AskProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { Provenance } from "@/components/ui/Provenance";
import { ago } from "@/lib/workspace/dates";
import { useExploreIndustry, useExplorePrimer, type ExploreIndustry } from "@/lib/data/explore";

import { useRememberVisit } from "./hooks";
import { IndustryRoute, Loaded, type PageName } from "./industry";
import { IndustryTop } from "./IndustryTop";
import { PrimerSources } from "./PrimerSources";
import { SaveButton } from "./Trail";

const PAGE: PageName = { title: "Primer", icon: "book" };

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

function PrimerBody({ slug }: { slug: string }) {
  const state = useExploreIndustry(slug);
  const industry = state.status === "ready" ? state.data : null;
  useRememberVisit(
    industry ? { href: `/explore/${slug}/primer`, label: `${industry.name}: primer` } : null,
  );
  return (
    <Loaded state={state} page={PAGE} what="this primer">
      {(i) => <PrimerView slug={slug} industry={i} />}
    </Loaded>
  );
}

function PrimerView({ slug, industry }: { slug: string; industry: ExploreIndustry }) {
  const state = useExplorePrimer(slug);
  const primer = state.status === "ready" ? state.data : null;
  const ask = useAsk();

  return (
    <>
      <IndustryTop slug={slug} name={industry.name} current="primer" label="Primer" />
      <RecordPage
        title={`${industry.name}: a primer`}
        icon="book"
        info="A short read on this industry. Every sentence names its source."
        actions={
          <SaveButton
            item={{
              id: `industry:${slug}`,
              kind: "Industry",
              label: industry.name,
              href: `/explore/${slug}`,
            }}
          />
        }
        aside={
          primer ? (
            <>
              <Panel title="Go further">
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="quiet"
                    size="sm"
                    onClick={() => ask.show(`Explain ${industry.name.toLowerCase()} to me`)}
                  >
                    Ask a question about this
                  </Button>
                  <Button href={`/explore/${slug}/moving`} variant="quiet" size="sm">
                    See what is moving
                  </Button>
                </div>
              </Panel>
              <PrimerSources sources={primer.sources} />
            </>
          ) : null
        }
      >
        {state.status === "loading" ? (
          <PageSkeleton label="Loading this primer" />
        ) : state.status === "error" ? (
          <ErrorBlock what="this primer" message={state.message} onRetry={state.reload} />
        ) : primer ? (
          <Panel>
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
          </Panel>
        ) : (
          <EmptyBlock
            title="The primer is not written yet"
            action={
              <Button href={`/explore/${slug}/moving`} variant="quiet" size="sm">
                See what is moving
              </Button>
            }
          >
            A primer is written once enough sources are read, and every sentence names its source.
          </EmptyBlock>
        )}
      </RecordPage>
    </>
  );
}

export function ExplorePrimer({ industry }: { industry?: string }) {
  return (
    <Screen>
      <IndustryRoute industry={industry} page={PAGE} what="this primer">
        {(slug) => <PrimerBody slug={slug} />}
      </IndustryRoute>
    </Screen>
  );
}
