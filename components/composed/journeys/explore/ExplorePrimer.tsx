"use client";

import { Fragment } from "react";

import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { useAsk } from "@/components/composed/ask/AskProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Provenance } from "@/components/ui/Provenance";
import { ago } from "@/lib/workspace/dates";
import { useExploreIndustry, useExplorePrimer, type ExploreIndustry } from "@/lib/data/explore";

import { useRememberVisit } from "./hooks";
import { Skeleton } from "@/components/ui/Skeleton";

import { IndustryNav, IndustryRoute, Loaded } from "./industry";
import { SaveButton, Trail } from "./Trail";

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
  return <Loaded state={state}>{(i) => <PrimerView slug={slug} industry={i} />}</Loaded>;
}

function PrimerView({ slug, industry }: { slug: string; industry: ExploreIndustry }) {
  const state = useExplorePrimer(slug);
  const primer = state.status === "ready" ? state.data : null;
  const ask = useAsk();

  return (
    <div>
      <Trail crumbs={[{ label: industry.name, href: `/explore/${slug}` }, { label: "Primer" }]} />
      <PageTitle
        title={`${industry.name}: a primer`}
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
      />
      <IndustryNav slug={slug} current="primer" />

      {state.status === "loading" ? (
        <Skeleton className="h-64 rounded-md" />
      ) : state.status === "error" ? (
        <ErrorBlock what="this primer" message={state.message} onRetry={state.reload} />
      ) : primer ? (
        <article className="max-w-2xl">
          <p className="mb-6 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <Badge>Primer</Badge>
            <span>
              {primer.readMinutes} minute read, {primer.sources.length} sources
            </span>
            <Provenance kind="inferred" label="Written by IntroLee" />
            <span>Sources read {ago(primer.readDaysAgo)}</span>
          </p>
          {primer.sections.map((s) => (
            <section key={s.heading} className="mb-6">
              <h2 className="font-serif text-xl text-ink">{s.heading}</h2>
              {s.paragraphs.map((p) => (
                <p key={p} className="mt-2 font-serif text-lg leading-relaxed text-ink">
                  <Cited text={p} />
                </p>
              ))}
            </section>
          ))}
          <section aria-label="Sources" className="mt-8 border-t border-line pt-4">
            <h2 className="text-sm font-sans-semibold text-ink-muted">Sources</h2>
            <ol className="mt-2 space-y-2 text-sm text-ink-muted">
              {primer.sources.map((s, i) => (
                <li
                  key={`${i}:${s.url}`}
                  id={`source-${i + 1}`}
                  className="flex flex-wrap items-center gap-2"
                >
                  <span className="min-w-0 break-words">
                    [{i + 1}] {s.name}
                    {s.url ? (
                      <>
                        ,{" "}
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="break-all underline underline-offset-2"
                        >
                          {s.url}
                        </a>
                      </>
                    ) : null}
                  </span>
                  <Provenance kind="public" />
                  <span className="text-xs text-ink-faint">Read {ago(s.readDaysAgo)}</span>
                </li>
              ))}
            </ol>
          </section>
          <div className="mt-6 flex flex-wrap gap-2">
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
        </article>
      ) : (
        <EmptyBlock
          title="No primer yet for this industry"
          action={
            <Button href={`/explore/${slug}`} variant="quiet" size="sm">
              Back to {industry.name}
            </Button>
          }
        >
          A primer is written once enough sources are read, and every sentence names its source.
        </EmptyBlock>
      )}
    </div>
  );
}

export function ExplorePrimer({ industry }: { industry?: string }) {
  return (
    <Screen>
      <IndustryRoute industry={industry} what="this primer">
        {(slug) => <PrimerBody slug={slug} />}
      </IndustryRoute>
    </Screen>
  );
}
