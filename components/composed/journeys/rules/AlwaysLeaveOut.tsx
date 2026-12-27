"use client";

import { NeverContact } from "@/components/composed/journeys/messages/NeverContact";
import { Panel } from "@/components/ui/Panel";
import { useOutreachSettings } from "@/lib/workspace/messages";

export function AlwaysLeaveOut() {
  const [settings, setSettings] = useOutreachSettings();
  return (
    <Panel title="Always leave out">
      <NeverContact
        unsaved={settings.neverContact}
        onForget={(entry) =>
          setSettings({
            ...settings,
            neverContact: settings.neverContact.filter((other) => other !== entry),
          })
        }
      />
    </Panel>
  );
}
