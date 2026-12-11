"use client";

import { ThemeControl } from "@/components/composed/ThemeControl";
import { CareerArcStatus } from "@/components/composed/profile/CareerArcStatus";
import { OutreachSettings } from "@/components/composed/journeys/messages/OutreachSettings";
import { Skeleton } from "@/components/ui/Skeleton";
import { Suspense } from "react";

import { useProfile } from "@/hooks/useProfile";

import { DashboardPanel } from "../DashboardPanel";
import { IntegrationsBoard } from "../integrations/IntegrationsBoard";
import { IntegrationsSkeleton } from "../integrations/IntegrationsSkeleton";
import { PageNotice, SetupNotice } from "../PageNotice";
import { CadenceOptions } from "./CadenceOptions";
import { NotificationMatrix } from "./NotificationMatrix";
import { LearningSection } from "./LearningSection";
import { OpportunityAlertsToggle } from "./OpportunityAlertsToggle";

import { SettingRow } from "./SettingRow";

const SKELETON_SECTIONS = 3;

const SECTIONS: [string, string][] = [
  ["notifications", "Notifications"],
  ["account", "Account"],
  ["appearance", "Appearance"],
  ["connections", "Connections"],
  ["cadence", "Follow-up cadence"],
  ["alerts", "Opportunity alerts"],
  ["learning", "Learning"],
  ["career-arc", "Career arc"],
];

/**
 * Account-level only. Everything about the person - name, contact, links,
 * skills, history, what they're looking for - lives on the Profile page and
 * is not duplicated here.
 */
export function SettingsPanel() {
  const { profile, loading, error } = useProfile();

  if (loading) {
    return (
      <div className="max-w-3xl space-y-6" role="status" aria-label="Loading your settings">
        {Array.from({ length: SKELETON_SECTIONS }).map((_, i) => (
          <Skeleton key={i} className="h-36 rounded-card" />
        ))}
      </div>
    );
  }

  if (error) {
    return <PageNotice isError>{error}</PageNotice>;
  }

  if (!profile) {
    return <SetupNotice subject="account" />;
  }

  return (
    <div className="flex gap-14">
      <nav aria-label="Settings sections" className="hidden w-48 flex-none md:block">
        <div className="sticky top-20 flex flex-col">
          {SECTIONS.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="rounded-md px-2 py-1.5 text-sm text-ink-muted hover:bg-surface-raised hover:text-ink"
            >
              {label}
            </a>
          ))}
        </div>
      </nav>
      <div className="min-w-0 max-w-3xl flex-1 space-y-8">
        <DashboardPanel
          id="notifications"
          title="Notifications"
          description="Calm by default. You decide what is allowed to interrupt you. These choices are kept in this browser for now."
        >
          <NotificationMatrix />
        </DashboardPanel>

        <DashboardPanel id="account" title="Account">
          <SettingRow
            label="Email"
            hint="Your sign-in address. Changing it needs re-verification, which isn't built yet."
          >
            <p className="break-all font-mono text-sm text-ink">{profile.email}</p>
          </SettingRow>
        </DashboardPanel>

        <DashboardPanel id="appearance" title="Appearance">
          <SettingRow label="Theme" hint="Light by default. Night is easier in a dim room.">
            <ThemeControl />
          </SettingRow>
        </DashboardPanel>

        <DashboardPanel
          id="connections"
          title="Connections"
          description="Accounts and keys you can connect. Each one is optional and used only when you ask."
        >
          <Suspense fallback={<IntegrationsSkeleton />}>
            <IntegrationsBoard />
          </Suspense>
        </DashboardPanel>

        <div id="outreach" className="scroll-mt-24">
          <OutreachSettings />
        </div>

        <DashboardPanel
          id="cadence"
          title="Follow-up cadence"
          description="How many follow-ups get drafted after the initial outreach, for both email and LinkedIn. Each one is drafted on demand from its tab on a contact's page."
        >
          <CadenceOptions />
        </DashboardPanel>

        <DashboardPanel
          id="alerts"
          title="Opportunity alerts"
          description="Public posts that fit you: a hiring post for one of your target roles, or news from a company you saved. Matched on your target roles, skills, location, work preference and saved companies, each with the reasons it was picked. Your resume text, history and contact details are never used."
        >
          <OpportunityAlertsToggle />
        </DashboardPanel>

        <section id="learning" className="scroll-mt-24">
          <DashboardPanel
            title="Learning from your ratings"
            description="Inroad learns from your ratings. When you mark a role or company as a good fit or not for me, that rating changes which roles and companies you see. Only the rated job's facts are used: its company, role type, technologies, location and level. Never your resume or contact details."
          >
            <LearningSection />
          </DashboardPanel>
        </section>

        <DashboardPanel id="career-arc" title="Career arc document">
          <CareerArcStatus careerArc={profile.career_arc} />
        </DashboardPanel>
      </div>
    </div>
  );
}
