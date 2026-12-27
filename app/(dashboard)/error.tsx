"use client";

import { PageNotice } from "@/components/composed/dashboard/PageNotice";
import { Button } from "@/components/ui/Button";

/** Shown inside the dashboard shell, so the menu stays and the person can leave the broken page. */
export default function DashboardError({ error }: { error: Error & { digest?: string } }) {
  return (
    <PageNotice
      isError
      title="This page hit an error"
      action={
        <>
          <Button size="sm" onClick={() => window.location.reload()}>
            Reload
          </Button>
          <Button href="/overview" variant="quiet" size="sm">
            Go to Overview
          </Button>
        </>
      }
    >
      {error.digest
        ? `Anything you already saved is still there. Reference: ${error.digest}.`
        : "Anything you already saved is still there."}
    </PageNotice>
  );
}
