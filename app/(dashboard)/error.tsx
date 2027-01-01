"use client";

import { PageNotice } from "@/components/composed/dashboard/PageNotice";
import { Button } from "@/components/ui/Button";
import { errorReference, PAGE_BROKE } from "@/lib/page-errors";

/** Shown inside the dashboard shell, so the menu stays and the person can leave the broken page. */
export default function DashboardError({ error }: { error: Error & { digest?: string } }) {
  return (
    <PageNotice
      isError
      title={PAGE_BROKE.title}
      action={
        <>
          <Button size="sm" onClick={() => window.location.reload()}>
            Reload
          </Button>
          <Button href="/overview" variant="quiet" size="sm">
            Go to Home
          </Button>
        </>
      }
    >
      {[PAGE_BROKE.body, errorReference(error.digest)].filter(Boolean).join(" ")}
    </PageNotice>
  );
}
