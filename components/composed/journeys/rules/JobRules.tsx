"use client";

import { LearningSection } from "@/components/composed/dashboard/settings/LearningSection";
import { JobRuleChanges } from "@/components/composed/journeys/jobseeker/JobRuleChanges";
import { LeftOutPanel } from "@/components/composed/journeys/jobseeker/LeftOutPanel";
import {
  emptyFormState,
  missingRequiredFields,
  toFormState,
} from "@/components/composed/profile/profile-form-state";
import { SearchPreferencesFields } from "@/components/composed/profile/SearchPreferencesFields";
import { useProfileForm } from "@/components/composed/profile/useProfileForm";
import { ChoosePage } from "@/components/composed/screen/ChoosePage";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextLink } from "@/components/ui/TextLink";
import { invalidate } from "@/lib/data/use-live";
import { changesSummary, ruleChanges } from "@/lib/jobs/rules";

import { AlwaysLeaveOut } from "./AlwaysLeaveOut";

const INFO =
  "Which jobs we look for and what we leave out. Nothing changes until you say to use it.";

/** The rules a person can fix here, so a save that they stop is explained beside them. */
const ON_PAGE = ["targetRoles", "workPreference"];

/** The rules of a job search as a draft on the left, and what is different on the right. */
export function JobRules() {
  const c = useProfileForm();
  const saved = c.profile ? toFormState(c.profile) : emptyFormState();
  const changes = c.form ? ruleChanges(saved, c.form) : [];
  // Fields of the profile that are not on this page can stop a save too.
  const missing = c.form && changes.length ? missingRequiredFields(c.form, false) : [];
  const elsewhere =
    missing.length > 0 || Object.keys(c.validationErrors).some((field) => !ON_PAGE.includes(field));

  function goBack() {
    c.update("targetRoles", saved.targetRoles);
    c.update("workPreference", saved.workPreference);
    c.update("regions", saved.regions);
    c.update("excludedPlaces", saved.excludedPlaces);
  }

  return (
    <ChoosePage
      info={INFO}
      changed={changes.length > 0}
      busy={c.saving}
      error={c.saveError}
      saved={c.saved ? "Saved. Your jobs are scored with these from now on." : null}
      summary={changesSummary(changes)}
      onSave={() => void c.save()}
      onBack={goBack}
      preview={
        <>
          <JobRuleChanges changes={changes} />
          <LeftOutPanel />
        </>
      }
    >
      {elsewhere && c.form ? (
        <Notice boxed>
          {missing.length
            ? `Still needed before you can save: ${missing.join(", ")}.`
            : "Something in your details needs a fix before you can save."}{" "}
          <TextLink href="/profile">Open your details</TextLink>
        </Notice>
      ) : null}
      {c.error ? (
        <ErrorBlock what="your rules" message={c.error} onRetry={() => invalidate("profile")} />
      ) : c.loading || !c.form ? (
        <div role="status" aria-label="Loading your rules">
          <Skeleton className="h-96 rounded-card" />
        </div>
      ) : (
        <Panel title="Which jobs we pick">
          <SearchPreferencesFields
            form={c.form}
            errors={c.validationErrors}
            update={c.update}
            onToggleWorkPreference={c.toggleWorkPreference}
          />
        </Panel>
      )}
      <div id="learning" className="scroll-mt-sticky">
        <Panel title="Learning from your ratings">
          <LearningSection />
        </Panel>
      </div>
      <AlwaysLeaveOut />
    </ChoosePage>
  );
}
