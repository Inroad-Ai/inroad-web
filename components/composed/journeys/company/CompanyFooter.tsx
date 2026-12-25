"use client";

import { useState } from "react";

import { RateMatch } from "@/components/composed/dashboard/ratings/RateMatch";
import { useSaved } from "@/components/composed/journeys/jobseeker/useJobseeker";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { updateCompanyStage } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { invalidate } from "@/lib/data/use-live";
import { FEATURES } from "@/lib/features";
import type { MatchRatings } from "@/lib/match-ratings";
import type { CompanyDetail } from "@/lib/types";
import { PIPELINE_STAGES, type PipelineStage } from "@/lib/types/company";
import { STAGE_WORDS } from "@/lib/workspace/stage-words";
import type { Company } from "@/lib/workspace/types";

export function CompanyFooter({
  detail,
  company,
  ratings,
  reading,
  onReadAgain,
  onFindPeople,
}: {
  detail: CompanyDetail;
  company: Company;
  ratings: MatchRatings;
  reading: boolean;
  onReadAgain: () => void;
  onFindPeople: () => void;
}) {
  const { isSaved, toggle } = useSaved();
  const [problem, setProblem] = useState(false);
  const person = detail.primary_contact?.id ?? detail.people?.[0]?.id;

  async function move(next: PipelineStage) {
    setProblem(false);
    try {
      await updateCompanyStage(detail.id, next, await requireAccessToken());
      invalidate("compan");
    } catch {
      setProblem(true);
    }
  }

  return (
    <footer className="grid gap-3 border-t border-line p-4">
      {problem ? <Notice boxed>Could not move that job. Try again.</Notice> : null}
      <div className="flex flex-wrap items-center gap-2">
        {person ? (
          <Button href={`/messages/new?person=${person}`} size="sm">
            Write a note
          </Button>
        ) : (
          <Button size="sm" onClick={onFindPeople}>
            Find someone to write to
          </Button>
        )}
        {FEATURES.tailor ? (
          <Button href={`/resume?company=${detail.id}`} size="sm" variant="quiet">
            Tailor your resume
          </Button>
        ) : null}
        <Select
          aria-label="Stage"
          value={detail.stage}
          onChange={(event) => void move(event.target.value as PipelineStage)}
        >
          {PIPELINE_STAGES.map((id) => (
            <option key={id} value={id}>
              {STAGE_WORDS[id]}
            </option>
          ))}
        </Select>
        <Button size="sm" variant="quiet" onClick={() => toggle(detail.id)}>
          {isSaved(detail.id) ? "Saved" : "Save"}
        </Button>
        <Button size="sm" variant="ghost" loading={reading} onClick={onReadAgain}>
          Read again
        </Button>
      </div>
      <RateMatch ratings={ratings} companyId={detail.id} subject={company.name} />
    </footer>
  );
}
