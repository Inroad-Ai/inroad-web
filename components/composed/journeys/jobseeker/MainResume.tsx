"use client";

import { CareerArcManager } from "@/components/composed/profile/CareerArcManager";
import { hasResumeData } from "@/components/composed/profile/profile-form-state";
import { ResumeManager } from "@/components/composed/profile/ResumeManager";
import { useProfileForm } from "@/components/composed/profile/useProfileForm";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { RecordSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import { invalidate } from "@/lib/data/use-live";

export function MainResume() {
  const c = useProfileForm();
  if (c.error) {
    return (
      <ErrorBlock what="your resume" message={c.error} onRetry={() => invalidate("profile")} />
    );
  }
  if (c.loading || !c.form) return <RecordSkeleton label="Loading your resume" />;
  return (
    <div className="grid gap-4">
      <Panel title="Resume">
        <ResumeManager
          hasResume={hasResumeData(c.form)}
          roleCount={c.form.workHistory.length}
          skillCount={c.form.skills.length}
          onParsed={c.applyParsedResume}
          onDeleted={c.applyDeletedResume}
        />
        {c.isDirty ? (
          <Button className="mt-3" loading={c.saving} onClick={c.save}>
            Save these details
          </Button>
        ) : null}
        {c.saveError ? (
          <Notice boxed className="mt-3">
            {c.saveError}{" "}
            <TextLink href="/profile">Check your details in What Introlee knows</TextLink>
          </Notice>
        ) : null}
        {c.saved && !c.isDirty ? <p className="mt-3 text-sm text-ink-muted">Saved.</p> : null}
      </Panel>
      <Panel title="Your career story">
        {c.profile ? (
          <CareerArcManager initial={c.profile.career_arc ?? null} />
        ) : (
          <p className="text-sm text-ink-muted">
            Save your resume details first, then add your career story.
          </p>
        )}
      </Panel>
    </div>
  );
}
