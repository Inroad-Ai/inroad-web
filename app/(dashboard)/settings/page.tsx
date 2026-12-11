import { Screen } from "@/components/composed/screen/Screen";
import { SettingsPanel } from "@/components/composed/dashboard/settings/SettingsPanel";
import { PageTitle } from "@/components/composed/workspace/PageTitle";

export default function SettingsPage() {
  return (
    <Screen what="your settings">
      <PageTitle
        title="Settings"
        sub="Your account, your connections and how InRoad follows up. Profile details live on Profile."
      />
      <SettingsPanel />
    </Screen>
  );
}
