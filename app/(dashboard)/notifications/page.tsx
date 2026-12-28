import { NotificationsSwitch } from "@/components/composed/journeys/founder/notifications/NotificationsSwitch";
import { Screen } from "@/components/composed/screen/Screen";
import { NotificationsPanel } from "@/components/composed/dashboard/notifications/NotificationsPanel";
import { JobGoalGate } from "@/components/composed/journeys/jobseeker/JobGoalGate";
import { OpportunityAlertsToggle } from "@/components/composed/dashboard/settings/OpportunityAlertsToggle";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";

export default function NotificationsPage() {
  return (
    <Screen>
      <NotificationsSwitch>
        <>
          <PageHeader
            title="Notifications"
            icon="bell"
            info="Hiring posts that fit what you are looking for, and news from companies you follow."
          />
          <JobGoalGate>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
              <NotificationsPanel />
              <aside>
                <Panel title="Tell me about">
                  <OpportunityAlertsToggle />
                </Panel>
              </aside>
            </div>
          </JobGoalGate>
        </>
      </NotificationsSwitch>
    </Screen>
  );
}
