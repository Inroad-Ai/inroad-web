"use client";

import { RecordPage } from "@/components/composed/screen/RecordPage";
import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { PageSkeleton } from "@/components/composed/screen/Skeletons";
import { useAsk } from "@/components/composed/ask/AskProvider";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { useExploreIndustry, useExplorePrimer, type ExploreIndustry } from "@/lib/data/explore";

import { useRememberVisit } from "./hooks";
import { IndustryRoute, Loaded, type PageName } from "./industry";
import { IndustryTop } from "./IndustryTop";
import { PrimerArticle } from "./PrimerArticle";
import { PrimerSources } from "./PrimerSources";
import { SaveButton } from "./Trail";

const PAGE: PageName = { title: "Primer", icon: "book" };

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
            <PrimerArticle primer={primer} />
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
