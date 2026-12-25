"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { Drawer } from "@/components/ui/Drawer";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { fetchCompany } from "@/lib/api-client/client";
import { useHasJobGoal } from "@/lib/data/goals";
import { companyFromDetail } from "@/lib/data/live/companies";
import { useLive } from "@/lib/data/use-live";
import { useMatchRatings } from "@/lib/match-ratings";

import { CompanyDrawerBody } from "./CompanyDrawerBody";

export function CompanyDrawer({ id }: { id: string }) {
  const router = useRouter();
  const back = useSearchParams().get("from") === "applications" ? "/applications" : "/companies";
  const job = useHasJobGoal();
  const row = useLive(
    (token, signal) => fetchCompany(id, token, signal),
    `company-detail:${id}`,
    job === true,
  );
  const detail = row.status === "ready" ? row.data : null;
  const company = useMemo(() => (detail ? companyFromDetail(detail) : null), [detail]);
  const loaded = useMemo(
    () => (detail?.ratings ?? []).map((rating) => ({ companyId: id, rating })),
    [detail, id],
  );
  const ratings = useMatchRatings(loaded);
  const close = () => router.push(back, { scroll: false });
  const missing = job === false || row.status === "error";

  return (
    <Drawer open side="right" wide label={company?.name ?? "Job"} onClose={close}>
      {detail && company && !missing ? (
        <CompanyDrawerBody
          key={id}
          detail={detail}
          company={company}
          ratings={ratings}
          onClose={close}
        />
      ) : missing ? (
        <div className="p-5">
          <EmptyBlock
            title="We could not find this job"
            action={
              <div className="flex gap-2">
                <Button size="sm" variant="quiet" onClick={close}>
                  Back to Jobs
                </Button>
                {row.status === "error" ? (
                  <Button size="sm" onClick={row.reload}>
                    Try again
                  </Button>
                ) : null}
              </div>
            }
          >
            The link may be old, or the company was removed.
          </EmptyBlock>
        </div>
      ) : (
        <div className="grid gap-3 p-5" role="status" aria-label="Loading">
          <Skeleton className="h-16 w-full rounded-md" />
          <Skeleton className="h-32 w-full rounded-md" />
          <Skeleton className="h-32 w-full rounded-md" />
        </div>
      )}
    </Drawer>
  );
}
