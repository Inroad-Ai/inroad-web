"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, type ReactNode } from "react";

import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { RecordSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { PanelFrame, SidePanel } from "@/components/ui/SidePanel";
import { ApiError, fetchCompany } from "@/lib/api-client/client";
import { useHasJobGoal } from "@/lib/data/goals";
import { companyFromDetail } from "@/lib/data/live/companies";
import { useLive } from "@/lib/data/use-live";
import { readCompanyName } from "@/lib/jobs/company-name";
import { openingsWithPlaces } from "@/lib/jobs/openings";
import { useMatchRatings } from "@/lib/match-ratings";
import type { CompanyDetail } from "@/lib/types";
import type { Company } from "@/lib/workspace/types";

import { CompanyDrawerBody } from "./CompanyDrawerBody";

/** The job, or null when it is no longer there: 422 is an address that is not an id at all. */
async function readJob(id: string, token: string, signal: AbortSignal) {
  try {
    return await fetchCompany(id, token, signal);
  } catch (caught) {
    if (caught instanceof ApiError && (caught.status === 404 || caught.status === 422)) return null;
    throw caught;
  }
}

function read(detail: CompanyDetail): Company {
  const company = companyFromDetail(detail);
  return {
    ...company,
    name: readCompanyName(company.name, detail),
    roles: openingsWithPlaces(company.roles, detail),
  };
}

export function CompanyDrawer({ id }: { id: string }) {
  const router = useRouter();
  const applications = useSearchParams().get("from") === "applications";
  const back = applications ? "/applications" : "/companies";
  const backLabel = applications ? "Back to Applications" : "Back to Jobs";
  const job = useHasJobGoal();
  const row = useLive(
    (token, signal) => readJob(id, token, signal),
    `company-detail:${id}`,
    job === true,
  );
  const detail = row.status === "ready" ? row.data : null;
  const company = useMemo(() => (detail ? read(detail) : null), [detail]);
  const loaded = useMemo(
    () => (detail?.ratings ?? []).map((rating) => ({ companyId: id, rating })),
    [detail, id],
  );
  const ratings = useMatchRatings(loaded);
  const close = () => router.push(back, { scroll: false });
  const backButton = (
    <Button size="sm" onClick={close}>
      {backLabel}
    </Button>
  );

  function state(): ReactNode {
    if (job === false) {
      return (
        <EmptyBlock title="This belongs to your Find a job pipeline" action={backButton}>
          Open that pipeline to see this job.
        </EmptyBlock>
      );
    }
    if (row.status === "error") {
      return (
        <ErrorBlock
          what="this job"
          message={row.message}
          onRetry={row.reload}
          back={{ href: back, label: backLabel }}
        />
      );
    }
    if (row.status === "ready") {
      return (
        <EmptyBlock title="This job is no longer in your list" action={backButton}>
          The company was removed, or the link is old. Your other jobs are still there.
        </EmptyBlock>
      );
    }
    return <RecordSkeleton label="Loading this job" />;
  }

  return (
    <SidePanel size="read" label={company?.name ?? "Job"} onClose={close}>
      {detail && company && job !== false ? (
        <CompanyDrawerBody
          key={id}
          detail={detail}
          company={company}
          ratings={ratings}
          onClose={close}
        />
      ) : (
        <PanelFrame title="Job" onClose={close}>
          {state()}
        </PanelFrame>
      )}
    </SidePanel>
  );
}
