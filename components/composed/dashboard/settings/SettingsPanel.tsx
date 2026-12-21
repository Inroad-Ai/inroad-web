"use client";

import { ThemeControl } from "@/components/composed/ThemeControl";
import { CareerArcStatus } from "@/components/composed/profile/CareerArcStatus";
import { OutreachSettings } from "@/components/composed/journeys/messages/OutreachSettings";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tabs } from "@/components/ui/Tabs";
import { Suspense, useEffect, useState } from "react";

import { useProfile } from "@/hooks/useProfile";

import { DashboardPanel } from "../DashboardPanel";
import { IntegrationsBoard } from "../integrations/IntegrationsBoard";
import { IntegrationsSkeleton } from "../integrations/IntegrationsSkeleton";
import { PageNotice, SetupNotice } from "../PageNotice";
import { AutoSendLog } from "./AutoSendLog";
import { CadenceOptions } from "./CadenceOptions";
import { NightlyRoutine } from "./NightlyRoutine";
import { SendingModeOptions } from "./SendingModeOptions";
import { NotificationMatrix } from "./NotificationMatrix";
import { LearningSection } from "./LearningSection";
import { GoalsSection } from "./GoalsSection";
import { DailyReviewToggle } from "./DailyReviewToggle";
import { OpportunityAlertsToggle } from "./OpportunityAlertsToggle";

import { SettingRow } from "./SettingRow";

const SKELETON_SECTIONS = 3;

const TABS = [
  { id: "general", label: "General" },
  { id: "goals", label: "Goals" },
  { id: "notifications", label: "Notifications" },
  { id: "connections", label: "Connections" },
  { id: "outreach", label: "Outreach" },
  { id: "learning", label: "Learning and data" },
] as const;

type TabId = (typeof TABS)[number]["id"];

/** Old in-page anchors still land on the right tab, so links from other screens keep working. */
const HASH_TO_TAB: Record<string, TabId> = {
  general: "general",
  goals: "goals",
  account: "general",
  appearance: "general",
  notifications: "notifications",
  alerts: "notifications",
  connections: "connections",
  outreach: "outreach",
  cadence: "outreach",
  sending: "outreach",
  routine: "outreach",
  learning: "learning",
  "career-arc": "learning",
};

function tabFromHash(): TabId {
  if (typeof window === "undefined") return "general";
  return HASH_TO_TAB[window.location.hash.slice(1)] ?? "general";
}

/**
 * Account-level only. Everything about the person - name, contact, links,
 * skills, history, what they're looking for - lives on the Profile page and
 * is not duplicated here. Five tabs keep each part short enough to see at once.
 */
export function SettingsPanel() {
  const { profile, loading, error } = useProfile();
  const [tab, setTab] = useState<TabId>("general");

  // Read the hash after mount so the server and first client render agree.
  useEffect(() => {
    setTab(tabFromHash());
    const onHash = () => setTab(tabFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  function choose(id: string) {
    setTab(id as TabId);
    window.history.replaceState(null, "", `#${id}`);
  }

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
    <div>
      <Tabs variant="underline" items={[...TABS]} activeId={tab} onChange={choose} />
      <div key={tab} className="max-w-3xl animate-fade-in space-y-6 pt-6">
        {tab === "general" ? (
          <>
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
          </>
        ) : null}

        {tab === "goals" ? (
          <DashboardPanel
            id="goals"
            title="Your goals"
            description="Up to three at a time. Switch between them from the top of the sidebar."
          >
            <GoalsSection />
          </DashboardPanel>
        ) : null}

        {tab === "notifications" ? (
          <>
            <DashboardPanel
              id="notifications"
              title="Notifications"
              description="Calm by default. You decide what is allowed to interrupt you. These choices are kept in this browser for now."
            >
              <NotificationMatrix />
            </DashboardPanel>
            <DashboardPanel
              id="alerts"
              title="Opportunity alerts"
              description="Public posts that fit you: a hiring post for one of your target roles, or news from a company you saved. Matched on your target roles, skills, location, work preference and saved companies, each with the reasons it was picked. Your resume text, history and contact details are never used."
            >
              <OpportunityAlertsToggle />
            </DashboardPanel>
            <DashboardPanel
              id="daily-review"
              title="Daily review"
              description="Once a day, Inroad works through your goals: it looks for new matches, writes the day's first messages and follow-ups, and tells you about news at your companies. Drafts appear in Ask Inroad and Review. Follow-ups wait for you; first messages follow your sending mode, under Outreach."
            >
              <DailyReviewToggle />
            </DashboardPanel>
          </>
        ) : null}

        {tab === "connections" ? (
          <DashboardPanel
            id="connections"
            title="Connections"
            description="Accounts and keys you can connect. Each one is optional and used only when you ask."
          >
            <Suspense fallback={<IntegrationsSkeleton />}>
              <IntegrationsBoard />
            </Suspense>
          </DashboardPanel>
        ) : null}

        {tab === "outreach" ? (
          <>
            <div id="outreach">
              <OutreachSettings />
            </div>
            <DashboardPanel
              id="sending"
              title="Sending"
              description="Who decides that a first message goes out. You can change this at any time."
            >
              <SendingModeOptions />
            </DashboardPanel>
            <DashboardPanel
              id="routine"
              title="Daily drafting"
              description="Have Inroad write the day's drafts at a time you pick. It only writes drafts. Whether any are sent follows the choice above."
            >
              <NightlyRoutine />
            </DashboardPanel>
            <DashboardPanel
              id="sending-log"
              title="What automatic sending did"
              description="Every message it scheduled or left for you, and why."
            >
              <AutoSendLog />
            </DashboardPanel>
            <DashboardPanel
              id="cadence"
              title="Follow-up cadence"
              description="How many follow-ups get drafted after the initial outreach, for both email and LinkedIn. Each one is drafted on demand from its tab on a contact's page."
            >
              <CadenceOptions />
            </DashboardPanel>
          </>
        ) : null}

        {tab === "learning" ? (
          <>
            <DashboardPanel
              id="learning"
              title="Learning from your ratings"
              description="Inroad learns from your ratings. When you mark a role or company as a good fit or not for me, that rating changes which roles and companies you see. Only the rated job's facts are used: its company, role type, technologies, location and level. Never your resume or contact details."
            >
              <LearningSection />
            </DashboardPanel>
            <DashboardPanel id="career-arc" title="Career arc document">
              <CareerArcStatus careerArc={profile.career_arc} />
            </DashboardPanel>
          </>
        ) : null}
      </div>
    </div>
  );
}
