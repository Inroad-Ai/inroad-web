import { Screen } from "@/components/composed/screen/Screen";
import { NotificationsPanel } from "@/components/composed/dashboard/notifications/NotificationsPanel";
import { PageTitle } from "@/components/composed/workspace/PageTitle";

export default function NotificationsPage() {
  return (
    <Screen what="your notifications">
      <div className="max-w-3xl">
        <PageTitle
          title="Notifications"
          sub="Hiring posts that fit what you are looking for, and news from companies you follow."
        />
        <NotificationsPanel />
      </div>
    </Screen>
  );
}
