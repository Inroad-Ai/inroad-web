"use client";

import { useState } from "react";

import { useSaved } from "@/components/composed/journeys/jobseeker/useJobseeker";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { updateCompanyStage } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import type { JobPeople } from "@/lib/data/job-people";
import { invalidate } from "@/lib/data/use-live";
import { FEATURES } from "@/lib/features";
import type { MatchRatings } from "@/lib/match-ratings";
import { contactFor } from "@/lib/outreach/contact-choice";
import { applyLink } from "@/lib/posting-link";
import type { CompanyDetail } from "@/lib/types";
import type { PipelineStage } from "@/lib/types/company";
import type { Company } from "@/lib/workspace/types";

import { JobMenu } from "./JobMenu";
import { PeopleSearchResult } from "./PeopleSearchResult";
import { WhoToWriteTo } from "./WhoToWriteTo";

export function CompanyFooter({
  detail,
  company,
  ratings,
  reading,
  onReadAgain,
  people,
}: {
  detail: CompanyDetail;
  company: Company;
  ratings: MatchRatings;
  reading: boolean;
  onReadAgain: () => void;
  people: JobPeople;
}) {
  const { isSaved, toggle } = useSaved();
  const [problem, setProblem] = useState(false);
  const contact = contactFor(detail);
  const canWrite = contact?.reachable ?? false;
  const apply = applyLink(detail.matched_role_url ?? detail.fitting_roles?.[0]?.url);
  const ratingError = ratings.errorFor(detail.id, "");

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
    <footer className="grid gap-2 border-t border-line p-3 sm:p-4">
      {problem ? <Notice boxed>Could not move that job. Try again.</Notice> : null}
      {ratingError ? <Notice size="xs">{ratingError}</Notice> : null}
      <WhoToWriteTo
        contact={contact}
        company={company.name}
        others={(detail.people ?? []).length > 0 && !people.run}
      />
      {contact ? null : <PeopleSearchResult search={people} company={company.name} />}
      <div className="flex flex-wrap items-center gap-2">
        {contact && canWrite ? (
          <Button href={`/messages/new?person=${contact.person.id}`} size="sm">
            Write a note
          </Button>
        ) : null}
        {apply ? (
          <Button
            href={apply.href}
            target="_blank"
            rel="noopener noreferrer"
            size="sm"
            variant={canWrite ? "quiet" : "primary"}
          >
            {apply.label}
          </Button>
        ) : null}
        {contact ? null : (
          <Button
            size="sm"
            variant={apply ? "quiet" : "primary"}
            loading={people.searching}
            onClick={people.start}
          >
            {people.run && !people.searching ? "Look again" : "Find someone to write to"}
          </Button>
        )}
        {FEATURES.tailor ? (
          <Button href={`/resume?company=${detail.id}`} size="sm" variant="quiet">
            Tailor your resume
          </Button>
        ) : null}
        <JobMenu
          companyId={detail.id}
          stage={detail.stage}
          onStage={(next) => void move(next)}
          saved={isSaved(detail.id)}
          onSave={() => toggle(detail.id)}
          ratings={ratings}
          reading={reading}
          onReadAgain={onReadAgain}
        />
      </div>
    </footer>
  );
}
