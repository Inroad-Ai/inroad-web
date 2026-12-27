import { Screen } from "@/components/composed/screen/Screen";
import { SettingsPanel } from "@/components/composed/dashboard/settings/SettingsPanel";
import { PageHeader } from "@/components/ui/PageHeader";

export default function SettingsPage() {
  return (
    <Screen>
      <PageHeader title="Settings" icon="sliders" />
      <SettingsPanel />
    </Screen>
  );
}
