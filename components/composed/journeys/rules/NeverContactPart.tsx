"use client";

import { NeverContact } from "@/components/composed/journeys/messages/NeverContact";
import { useOutreachSettings } from "@/lib/workspace/messages";

/** Who is never contacted, inside the leave out card. */
export function NeverContactPart() {
  const [settings, setSettings] = useOutreachSettings();
  return (
    <div className="[&_button]:border-solid">
      <NeverContact
        unsaved={settings.neverContact}
        onForget={(entry) =>
          setSettings({
            ...settings,
            neverContact: settings.neverContact.filter((other) => other !== entry),
          })
        }
      />
    </div>
  );
}
