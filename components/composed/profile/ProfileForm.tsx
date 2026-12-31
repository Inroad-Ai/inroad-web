"use client";

import { useEffect, useState } from "react";

import { PageNotice } from "@/components/composed/dashboard/PageNotice";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tabs } from "@/components/ui/Tabs";
import { TextLink } from "@/components/ui/TextLink";
import { ReadinessCard } from "@/components/composed/journeys/jobseeker/ReadinessCard";
import type { CareerArcDocument } from "@/lib/api-client/client";
import { plural } from "@/lib/format";
import { profileView, shownTab, type ProfileTab } from "@/lib/profile-view";
import { useGoals } from "@/lib/workspace/goals";
import { CareerArcManager } from "./CareerArcManager";
import { CertificatesEditor } from "./CertificatesEditor";
import { EducationEditor } from "./EducationEditor";
import { FoundForYou } from "./FoundForYou";
import { NameSearch } from "./NameSearch";
import { LanguagesEditor } from "./LanguagesEditor";
import { OnlinePresenceFields } from "./OnlinePresenceFields";
import { PersonalDetailsFields } from "./PersonalDetailsFields";
import { ProfileHeader } from "./ProfileHeader";
import { ProfessionalStoryFields } from "./ProfessionalStoryFields";
import { ProfileSaveBar } from "./ProfileSaveBar";
import { ProfilePreview, type EditTarget } from "./ProfilePreview";
import { ProfileSection } from "./ProfileSection";
import { ProfileSectionJump } from "./ProfileSectionJump";
import { ProjectsEditor } from "./ProjectsEditor";
import { ResumeManager } from "./ResumeManager";
import { SearchPreferencesFields } from "./SearchPreferencesFields";
import { WorkHistoryEditor } from "./WorkHistoryEditor";
import {
  completionPercent,
  hasResumeData,
  missingRequiredFields,
  saveStatus,
} from "./profile-form-state";
import { useProfileForm } from "./useProfileForm";

const SECTIONS = {
  personal: { id: "profile-personal", label: "Personal details" },
  online: { id: "profile-online", label: "Online presence" },
  resume: { id: "profile-resume", label: "Resume" },
  careerArc: { id: "profile-career-arc", label: "Career arc document" },
  search: { id: "profile-search", label: "Search preferences" },
  story: { id: "profile-story", label: "Professional story" },
  experience: { id: "profile-experience", label: "Experience" },
  projects: { id: "profile-projects", label: "Projects" },
  education: { id: "profile-education", label: "Education" },
  certificates: { id: "profile-certificates", label: "Certificates & achievements" },
  languages: { id: "profile-languages", label: "Languages" },
} as const;

/** The story tab is long on a phone, so it gets links to each part. */
const STORY_SECTIONS = [
  { ...SECTIONS.personal, label: "Personal" },
  { ...SECTIONS.online, label: "Links" },
  { ...SECTIONS.story, label: "Summary" },
  SECTIONS.experience,
  SECTIONS.education,
  { ...SECTIONS.certificates, label: "Certificates" },
  SECTIONS.languages,
];

const TAB_FOR_HASH: Record<string, ProfileTab> = {
  "profile-found": "story",
  "profile-career-arc": "documents",
  "profile-resume": "documents",
  "profile-search": "search",
  "profile-projects": "projects",
  "profile-personal": "story",
  "profile-online": "story",
  "profile-story": "story",
  "profile-experience": "story",
  "profile-education": "story",
  "profile-certificates": "story",
  "profile-languages": "story",
};

export function ProfileForm() {
  const { active } = useGoals();
  const journey = active?.journey;
  // The view only asks for search preferences while a job search is open.
  const controller = useProfileForm({ needsSearch: journey === "job_seeker" });
  const { profile, form, validationErrors: errors, update } = controller;
  const [wanted, setTab] = useState<ProfileTab>("story");
  const [previewing, setPreviewing] = useState(false);
  // The career arc saves on its own, so keep what it saved: switching tabs
  // would otherwise bring back the copy loaded with the page.
  const [savedArc, setSavedArc] = useState<CareerArcDocument | null | undefined>(undefined);

  // Links like /profile#profile-career-arc land on the tab that holds that section.
  useEffect(() => {
    const target = TAB_FOR_HASH[window.location.hash.replace("#", "")];
    if (target) setTab(target);
  }, []);

  if (controller.loading || (!controller.error && !form)) {
    return (
      <div role="status" className="space-y-6" aria-label="Loading your profile">
        <Skeleton className="h-16 w-72" />
        <Skeleton className="h-80 rounded-card" />
      </div>
    );
  }

  // A failed refresh keeps what is on screen.
  if (controller.error && !form) {
    return <PageNotice isError>{controller.error}</PageNotice>;
  }

  if (!form) return null;

  const careerArc = savedArc === undefined ? (profile?.career_arc ?? null) : savedArc;
  const view = profileView(journey, Boolean(careerArc));
  const tab = shownTab(view, wanted);
  const completion = completionPercent(form, view.needsSearch);
  const editing = !previewing;

  function editFromPreview(target: EditTarget) {
    setTab(target);
    setPreviewing(false);
  }

  return (
    <div className="max-w-5xl">
      <ProfileHeader form={form} profile={profile} onSaved={controller.replaceProfile}>
        <Button
          variant="quiet"
          size="sm"
          className="border-solid max-sm:h-11 max-sm:flex-auto"
          onClick={() => setPreviewing((on) => !on)}
        >
          {previewing ? "Back to editing" : "Preview profile"}
        </Button>
        {journey === "job_seeker" ? null : (
          <div className="w-48 max-sm:w-full">
            <p className="mb-1.5 text-right text-xs text-ink-faint">{completion}% complete</p>
            <ProgressBar value={completion / 100} label="Profile completeness" />
          </div>
        )}
      </ProfileHeader>
      {view.showProductLink ? (
        <p className="mt-4 text-sm text-ink-muted">
          What you sell and who buys it live on your{" "}
          <TextLink href="/product">Product page</TextLink>.
        </p>
      ) : null}

      {previewing ? (
        <div style={{ marginTop: 24 }}>
          <ProfilePreview
            view={view}
            form={form}
            careerArc={careerArc}
            unsaved={controller.isDirty}
            onEdit={editFromPreview}
          />
        </div>
      ) : (
        <>
          {active?.journey === "job_seeker" ? (
            <ReadinessCard
              goalId={active.id}
              profile={profile ?? null}
              locked={controller.isDirty}
              onSaved={(saved) => saved && controller.replaceProfile(saved)}
              onImport={() => setTab("documents")}
            />
          ) : null}
          {profile ? (
            <div className="mt-6 space-y-6">
              <FoundForYou onSaved={controller.replaceProfile} />
              <NameSearch
                onSaved={controller.replaceProfile}
                about={[
                  profile.company || profile.work_history?.[0]?.company,
                  profile.location,
                ].join("|")}
              />
            </div>
          ) : null}
          <div style={{ marginTop: 22 }}>
            <Tabs
              items={view.tabs.map((item) => ({
                id: item.id,
                label: item.label,
                count: item.id === "projects" ? form.projects.length : undefined,
              }))}
              activeId={tab}
              onChange={(id) => setTab(id as ProfileTab)}
              phoneColumns={2}
            />
          </div>

          <div style={{ marginTop: 24 }} className="space-y-6">
            {tab === "story" ? (
              <>
                <ProfileSectionJump items={STORY_SECTIONS} />
                <ProfileSection section={SECTIONS.personal} meta="Name and email required">
                  <PersonalDetailsFields form={form} errors={errors} update={update} />
                </ProfileSection>

                <ProfileSection section={SECTIONS.online} meta="Optional">
                  <OnlinePresenceFields form={form} errors={errors} update={update} />
                </ProfileSection>

                <ProfileSection section={SECTIONS.story} meta="Used for outreach">
                  <ProfessionalStoryFields form={form} update={update} />
                </ProfileSection>

                <ProfileSection
                  section={SECTIONS.experience}
                  meta={plural(form.workHistory.length, "role", "roles")}
                >
                  <WorkHistoryEditor
                    entries={form.workHistory}
                    onChange={(workHistory) => update("workHistory", workHistory)}
                  />
                </ProfileSection>

                <ProfileSection
                  section={SECTIONS.education}
                  meta={plural(form.education.length, "entry", "entries")}
                >
                  <EducationEditor
                    entries={form.education}
                    onChange={(education) => update("education", education)}
                  />
                </ProfileSection>

                <ProfileSection
                  section={SECTIONS.certificates}
                  meta={plural(form.certificates.length, "certificate", "certificates")}
                >
                  <CertificatesEditor
                    entries={form.certificates}
                    onChange={(certificates) => update("certificates", certificates)}
                  />
                </ProfileSection>

                <ProfileSection
                  section={SECTIONS.languages}
                  meta={plural(form.languages.length, "language", "languages")}
                >
                  <LanguagesEditor
                    entries={form.languages}
                    onChange={(languages) => update("languages", languages)}
                  />
                </ProfileSection>
              </>
            ) : null}

            {tab === "projects" ? (
              <ProfileSection
                section={SECTIONS.projects}
                meta={plural(form.projects.length, "project", "projects")}
              >
                <ProjectsEditor
                  entries={form.projects}
                  onChange={(projects) => update("projects", projects)}
                />
              </ProfileSection>
            ) : null}

            {tab === "search" ? (
              <ProfileSection section={SECTIONS.search} meta="Used for matching">
                <SearchPreferencesFields
                  form={form}
                  errors={errors}
                  update={update}
                  onToggleWorkPreference={controller.toggleWorkPreference}
                />
              </ProfileSection>
            ) : null}

            {tab === "documents" ? (
              <>
                <ProfileSection
                  section={{ ...SECTIONS.resume, label: view.resumeLabel }}
                  meta="Optional, PDF or DOCX"
                >
                  <ResumeManager
                    hasResume={hasResumeData(form)}
                    roleCount={form.workHistory.length}
                    skillCount={form.skills.length}
                    onParsed={controller.applyParsedResume}
                    onDeleted={controller.applyDeletedResume}
                  />
                </ProfileSection>

                {view.showCareerArc ? (
                  <ProfileSection section={SECTIONS.careerArc} meta="Optional">
                    {profile ? (
                      <CareerArcManager initial={careerArc} onSaved={setSavedArc} />
                    ) : (
                      <p className="text-sm text-ink-muted">
                        Save your profile first, then add a career arc document here.
                      </p>
                    )}
                  </ProfileSection>
                ) : null}
              </>
            ) : null}

            {editing ? (
              <ProfileSaveBar
                status={saveStatus({
                  hasProfile: Boolean(profile),
                  isDirty: controller.isDirty,
                  saved: controller.saved,
                  missing: missingRequiredFields(form, view.needsSearch),
                })}
                // Right after a save it stays, so the person sees that it worked.
                resting={
                  Boolean(profile) &&
                  !controller.isDirty &&
                  !controller.saved &&
                  !controller.saveError
                }
                aboveTabBar={journey === "founder" || journey === "meet_people"}
                saving={controller.saving}
                saveError={controller.saveError}
                onSave={controller.save}
              />
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}
