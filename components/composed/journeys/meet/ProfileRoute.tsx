"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { FoundForYou } from "@/components/composed/profile/FoundForYou";
import { NameSearch } from "@/components/composed/profile/NameSearch";
import { ProfileForm } from "@/components/composed/profile/ProfileForm";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { useKnows } from "@/lib/data/meet-knows";
import { useGoals } from "@/lib/workspace/goals";

import { KnowsColumns } from "./KnowsColumns";

const TITLE = "What Introlee knows";
const FULL = "/profile?edit=all";

/** The full form, as every journey has it. */
function FullForm({ back }: { back?: boolean }) {
  return (
    <>
      <PageHeader
        title={TITLE}
        icon="user"
        actions={
          back ? (
            <Button href="/profile" size="sm" variant="quiet" className="border-solid max-sm:h-11">
              Back to the summary
            </Button>
          ) : undefined
        }
      />
      <ProfileForm />
    </>
  );
}

function Summary({ goalId }: { goalId: string }) {
  const state = useKnows(goalId);
  const knows = state.status === "ready" ? state.data : null;
  const count = knows ? knows.told.length + knows.read.length + knows.guesses.length : 0;

  return (
    <>
      <PageHeader
        title={TITLE}
        icon="user"
        actions={
          <Button
            href={FULL}
            size="sm"
            variant="quiet"
            className="border-solid max-sm:h-11"
            icon={<Ic n="plus" />}
          >
            Add something
          </Button>
        }
      />
      {state.status === "error" ? (
        <ErrorBlock what="what we know" message={state.message} onRetry={state.reload} />
      ) : !knows ? (
        <div role="status" aria-label="Loading" className="grid gap-5 lg:grid-cols-3">
          {[0, 1, 2].map((column) => (
            <Skeleton key={column} className="h-80 !rounded-card" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          <div>
            <h2 className="text-2xl font-sans-semibold text-ink">
              {count === 1 ? "1 thing we know about you" : `${count} things we know about you`}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              We use them to choose and to write. Nobody else sees them.
            </p>
            <Button href={FULL} size="sm" variant="quiet" className="mt-3 border-solid max-sm:h-11">
              Edit everything
            </Button>
          </div>
          <KnowsColumns goalId={goalId} knows={knows} />
          <FoundForYou onSaved={state.reload} />
          <NameSearch onSaved={state.reload} />
        </div>
      )}
    </>
  );
}

/** Meet people sees a summary of what is known; a link to a part of the form, and
 * every other journey, gets the form. */
export function ProfileRoute() {
  const { active, goalsLoaded, goalsFailed } = useGoals();
  const edit = useSearchParams().get("edit");
  const [anchored, setAnchored] = useState<boolean | null>(null);
  useEffect(() => setAnchored(window.location.hash.startsWith("#profile-")), [edit]);

  if (anchored === null || (!goalsLoaded && !goalsFailed)) {
    return (
      <>
        <PageHeader title={TITLE} icon="user" />
        <div role="status" className="space-y-6" aria-label="Loading your profile">
          <Skeleton className="h-16 w-72 max-w-full rounded-card" />
          <Skeleton className="h-80 !rounded-card" />
        </div>
      </>
    );
  }
  if (active?.journey !== "meet_people") return <FullForm />;
  if (edit || anchored) return <FullForm back />;
  return <Summary goalId={active.id} />;
}
