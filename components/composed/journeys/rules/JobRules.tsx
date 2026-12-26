"use client";

import { LearningSection } from "@/components/composed/dashboard/settings/LearningSection";
import { LeftOutPanel } from "@/components/composed/journeys/jobseeker/LeftOutPanel";
import {
  missingRequiredFields,
  saveStatus,
} from "@/components/composed/profile/profile-form-state";
import { ProfileSaveBar } from "@/components/composed/profile/ProfileSaveBar";
import { SearchPreferencesFields } from "@/components/composed/profile/SearchPreferencesFields";
import { useProfileForm } from "@/components/composed/profile/useProfileForm";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";

function Preferences() {
  const c = useProfileForm();
  if (c.error) return <Notice boxed>{c.error}</Notice>;
  if (c.loading || !c.form) return <Skeleton className="h-60" />;
  return (
    <Panel title="Which jobs we pick">
      <SearchPreferencesFields
        form={c.form}
        errors={c.validationErrors}
        update={c.update}
        onToggleWorkPreference={c.toggleWorkPreference}
      />
      <ProfileSaveBar
        status={saveStatus({
          hasProfile: Boolean(c.profile),
          isDirty: c.isDirty,
          saved: c.saved,
          missing: missingRequiredFields(c.form),
        })}
        saving={c.saving}
        saveError={c.saveError}
        onSave={c.save}
      />
    </Panel>
  );
}

export function JobRules() {
  return (
    <>
      <Preferences />
      <LeftOutPanel />
      <div id="learning">
        <Panel title="Learning from your ratings">
          <LearningSection />
        </Panel>
      </div>
    </>
  );
}
