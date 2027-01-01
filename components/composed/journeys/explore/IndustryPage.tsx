"use client";

import { useState } from "react";

import { RecordPage } from "@/components/composed/screen/RecordPage";
import { Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { Provenance } from "@/components/ui/Provenance";
import { Switch } from "@/components/ui/Switch";
import { TextLink } from "@/components/ui/TextLink";
import { useExploreIndustry, type ExploreIndustry } from "@/lib/data/explore";

import { GoalMaker } from "./GoalMaker";
import { useRememberVisit } from "./hooks";
import { IndustryRoute, Loaded, type PageName } from "./industry";
import { IndustryTop } from "./IndustryTop";
import { IndustryProblems } from "./IndustryProblems";
import { SubIndustries } from "./SubIndustries";
import { SaveButton } from "./Trail";

const PAGE: PageName = { title: "Industry", icon: "compass" };

function IndustryBody({ slug }: { slug: string }) {
  const state = useExploreIndustry(slug);
  const industry = state.status === "ready" ? state.data : null;
  useRememberVisit(industry ? { href: `/explore/${slug}`, label: industry.name } : null);
  return (
    <Loaded state={state} page={PAGE}>
      {(i) => <IndustryView slug={slug} industry={i} />}
    </Loaded>
  );
}

function IndustryView({ slug, industry }: { slug: string; industry: ExploreIndustry }) {
  const [showFit, setShowFit] = useState(false);
  const [goalOpen, setGoalOpen] = useState(false);
  const canShowFit = industry.subAreas.some((a) => a.fit);

  return (
    <>
      <IndustryTop slug={slug} name={industry.name} current="overview" />
      <RecordPage
        title={industry.name}
        icon="compass"
        info="What this industry is made of, and the problems its companies say they solve."
        headline={industry.blurb || undefined}
        actions={
          <>
            <SaveButton
              item={{
                id: `industry:${slug}`,
                kind: "Industry",
                label: industry.name,
                href: `/explore/${slug}`,
              }}
              follow
            />
            <Button size="sm" onClick={() => setGoalOpen((o) => !o)} aria-expanded={goalOpen}>
              Make this a goal
            </Button>
          </>
        }
        numbers={[
          { value: industry.companiesTotal.toLocaleString("en-US"), label: "companies" },
          { value: industry.subAreas.length, label: "sub-industries" },
          { value: industry.problems.length, label: "problems they solve" },
        ]}
        aside={
          <>
            <Panel title="In one paragraph">
              {industry.paragraph ? (
                <>
                  <p className="text-sm text-ink">{industry.paragraph}</p>
                  <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    <Provenance kind="inferred" label="Written by IntroLee" />
                    <span>From the sources on this page.</span>
                  </p>
                </>
              ) : (
                <p className="text-sm text-ink-muted">
                  Not written yet. It is written once enough companies here are read.
                </p>
              )}
            </Panel>
            <Panel title="For you, if you add a profile">
              {canShowFit ? (
                <label className="mb-2 flex items-center gap-2 text-sm text-ink">
                  <Switch checked={showFit} onChange={setShowFit} label="Show which fit you" />
                  Show which sub-industries fit you
                </label>
              ) : null}
              <p className="text-sm text-ink-muted">
                We could show which of these companies fit your skills. Optional: add them in{" "}
                <TextLink href="/profile">your profile</TextLink>. Nothing is stored about you from
                this page.
              </p>
            </Panel>
          </>
        }
      >
        {goalOpen ? (
          <GoalMaker
            initial={`Understand ${industry.name.toLowerCase()}`}
            industry={industry.name}
            onCancel={() => setGoalOpen(false)}
            onAdded={() => setGoalOpen(false)}
          />
        ) : null}
        <SubIndustries industry={industry} showFit={showFit} />
        <IndustryProblems slug={slug} problems={industry.problems} />
      </RecordPage>
    </>
  );
}

export function IndustryPage({ industry }: { industry?: string }) {
  return (
    <Screen>
      <IndustryRoute industry={industry} page={PAGE} what="this industry">
        {(slug) => <IndustryBody slug={slug} />}
      </IndustryRoute>
    </Screen>
  );
}
