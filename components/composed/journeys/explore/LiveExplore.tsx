"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { RecordPage } from "@/components/composed/screen/RecordPage";
import { ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PipelineLoader } from "@/components/ui/PipelineLoader";
import { readIndustry, startIndustry, type IndustryMap } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { IndustryMapMain, IndustryMapSide, NothingHeld } from "./IndustryMapResult";

const POLL_MS = 2_500;

type Phase =
  { name: "idle" } | { name: "running" } | { name: "failed" } | { name: "done"; map: IndustryMap };

/** Name an industry, a product or a problem; we read what our own data holds on it. */
export function LiveExplore() {
  const router = useRouter();
  const asked = useSearchParams().get("q") ?? "";
  const [text, setText] = useState(asked);
  const [tries, setTries] = useState(0);
  const [phase, setPhase] = useState<Phase>({ name: "idle" });

  useEffect(() => {
    const query = asked.trim();
    if (query.length < 2) return;
    let stop = false;
    setPhase({ name: "running" });
    void (async () => {
      try {
        let job = await startIndustry(query, await requireAccessToken());
        while (!stop && job.status === "running" && job.job_id) {
          await new Promise((r) => setTimeout(r, POLL_MS));
          job = await readIndustry(job.job_id, await requireAccessToken());
        }
        if (stop) return;
        setPhase(job.result ? { name: "done", map: job.result } : { name: "failed" });
      } catch {
        if (!stop) setPhase({ name: "failed" });
      }
    })();
    return () => {
      stop = true;
    };
  }, [asked, tries]);

  const map = phase.name === "done" ? phase.map : null;
  const held = map && (map.companies.length > 0 || map.roles.length > 0) ? map : null;

  return (
    <Screen>
      <RecordPage
        title="Map of an industry"
        icon="mapp"
        info="Companies, roles they hire for, funding and investors from our data."
        headline="What do you want to understand?"
        advice="Name an industry, a product or a problem. We read what our own company data holds on it."
        aside={held ? <IndustryMapSide map={held} /> : null}
      >
        <form
          className="flex max-w-2xl flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim().length >= 2)
              router.push(`/explore/map?q=${encodeURIComponent(text.trim())}`);
          }}
        >
          <label htmlFor="explore-q" className="sr-only">
            What do you want to understand
          </label>
          <Input
            id="explore-q"
            className="min-w-0 flex-1"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="For example: batteries, grid storage, clinics"
          />
          <Button type="submit" disabled={text.trim().length < 2}>
            Find
          </Button>
        </form>
        {phase.name === "running" ? (
          <PipelineLoader
            heading={`Reading our company data on "${asked}"`}
            tagline="This takes about 20 seconds."
          />
        ) : phase.name === "failed" ? (
          <ErrorBlock what={`our data on "${asked}"`} onRetry={() => setTries((n) => n + 1)} />
        ) : held ? (
          <IndustryMapMain key={asked} map={held} />
        ) : map ? (
          <NothingHeld industry={map.industry} />
        ) : null}
      </RecordPage>
    </Screen>
  );
}
