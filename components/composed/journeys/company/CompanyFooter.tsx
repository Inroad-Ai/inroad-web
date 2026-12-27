"use client";

import { useState } from "react";

import { RateMatch } from "@/components/composed/dashboard/ratings/RateMatch";
import { useSaved } from "@/components/composed/journeys/jobseeker/useJobseeker";
import { NoWayYet } from "@/components/composed/journeys/people/NoWayYet";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { updateCompanyStage } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { invalidate } from "@/lib/data/use-live";
import { FEATURES } from "@/lib/features";
import type { MatchRatings } from "@/lib/match-ratings";
import { findEmailFor } from "@/lib/data/people";
import { reachableRow } from "@/lib/outreach/reachable";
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
  const known = [detail.primary_contact, ...(detail.people ?? [])].filter((each) => each != null);
  const reachable = known.find(reachableRow);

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
        {reachable ? (
          <Button href={`/messages/new?person=${reachable.id}`} size="sm">
            Write a note
          </Button>
        ) : known[0] ? (
          <NoWayYet
            name={known[0].name}
            company={company.name}
            look={() => findEmailFor(known[0]!.id)}
          />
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
