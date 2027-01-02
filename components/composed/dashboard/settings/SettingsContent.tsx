"use client";

import { Suspense } from "react";

import { FounderSchedule } from "@/components/composed/journeys/founder/settings/FounderSchedule";
import { AlwaysLeaveOut } from "@/components/composed/journeys/rules/AlwaysLeaveOut";
import { TextLink } from "@/components/ui/TextLink";

import { DashboardPanel } from "../DashboardPanel";
import { IntegrationsBoard } from "../integrations/IntegrationsBoard";
import { IntegrationsSkeleton } from "../integrations/IntegrationsSkeleton";
import { AutomaticWorkNote } from "./AutomaticWorkNote";
import { AutoSendLog } from "./AutoSendLog";
import { BillingPanel } from "./BillingPanel";
import { CadenceOptions } from "./CadenceOptions";
import { DailyReviewToggle } from "./DailyReviewToggle";
import { DeleteAccount } from "./DeleteAccount";
import { GoalsSection } from "./GoalsSection";
import { NightlyRoutine } from "./NightlyRoutine";
import { OpportunityAlertsToggle } from "./OpportunityAlertsToggle";
import { ScheduledSends } from "./ScheduledSends";
import { SendingModeOptions } from "./SendingModeOptions";
import { SettingRow } from "./SettingRow";
import { UsageLines } from "./UsageLines";
import type { SettingsTabId } from "./settings-tabs";
import { YourData } from "./YourData";

export function SettingsContent({ tab, email }: { tab: SettingsTabId; email: string }) {
  if (tab === "you") {
    return (
      <>
        <DashboardPanel id="account" title="Account">
          <SettingRow label="Email" hint="You sign in with this address.">
            <p className="break-all font-mono text-sm text-ink">{email}</p>
          </SettingRow>
          <p className="mt-3 text-sm">
            <TextLink href="/profile">Change your name</TextLink>
          </p>
        </DashboardPanel>
        <DashboardPanel
          id="usage"
          title="Usage"
          description="How much you have used. Each count starts again by itself."
        >
          <UsageLines />
        </DashboardPanel>
        <DeleteAccount />
      </>
    );
  }
  if (tab === "billing") return <BillingPanel />;
  if (tab === "when") {
    return (
      <>
        <AutomaticWorkNote />
        <FounderSchedule />
        <DashboardPanel
          id="routine"
          title="Daily drafting"
          description="Have IntroLee write the day's drafts at a time you pick. It only writes drafts. Whether any are sent follows your choice under Sending."
        >
          <NightlyRoutine />
        </DashboardPanel>
        <DashboardPanel
          id="daily-review"
          title="Daily review"
          description="Once a day, IntroLee works through your pipelines: it looks for new matches, writes the day's first messages and follow-ups, and tells you about news at your companies. Follow-ups wait for you; first messages follow your sending mode."
        >
          <DailyReviewToggle />
        </DashboardPanel>
        <DashboardPanel
          id="alerts"
          title="Opportunity alerts"
          description="Public posts that fit you: a hiring post for one of your target roles, or news from a company you saved. Your resume text, history and contact details are never used."
        >
          <OpportunityAlertsToggle />
        </DashboardPanel>
      </>
    );
  }
  if (tab === "sending") {
    return (
      <>
        <DashboardPanel
          id="sending"
          title="Sending"
          description="Who decides that a first message goes out. You can change this at any time."
        >
          <SendingModeOptions />
        </DashboardPanel>
        <DashboardPanel
          id="waiting"
          title="Waiting to go out"
          description="Every email set to send on its own: who gets it and when."
        >
          <ScheduledSends />
        </DashboardPanel>
        <DashboardPanel
          id="cadence"
          title="Follow-up cadence"
          description="How many follow-ups get drafted after the initial outreach, for both email and LinkedIn."
        >
          <CadenceOptions />
        </DashboardPanel>
        <DashboardPanel
          id="sending-log"
          title="What automatic sending did"
          description="Every message it scheduled or left for you, and why."
        >
          <AutoSendLog />
        </DashboardPanel>
        <AlwaysLeaveOut />
      </>
    );
  }
  if (tab === "data") return <YourData />;
  if (tab === "pipelines") {
    return (
      <DashboardPanel
        id="pipelines"
        title="Your pipelines"
        description="Up to three at a time. Switch between them from the top of the sidebar."
      >
        <GoalsSection />
      </DashboardPanel>
    );
  }
  return (
    <Suspense fallback={<IntegrationsSkeleton />}>
      <IntegrationsBoard key={tab} only={tab === "ai" ? "ai" : "accounts"} />
    </Suspense>
  );
}
