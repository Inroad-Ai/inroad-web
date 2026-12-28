"use client";

import { useState } from "react";

import { AlwaysLeaveOut } from "@/components/composed/journeys/rules/AlwaysLeaveOut";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import { fetchDataExport } from "@/lib/api-client/account-export";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { DashboardPanel } from "../DashboardPanel";
import { DeleteAccount } from "./DeleteAccount";
import { SettingRow } from "./SettingRow";

function save(data: Record<string, unknown>): void {
  const file = JSON.stringify(data, null, 2);
  const url = URL.createObjectURL(new Blob([file], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "inroad-my-data.json";
  link.click();
  URL.revokeObjectURL(url);
}

function Download() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function download() {
    setBusy(true);
    setError(null);
    try {
      save(await fetchDataExport(await requireAccessToken()));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not prepare your download.");
    }
    setBusy(false);
  }

  return (
    <>
      <SettingRow
        label="Download everything"
        hint="Your profile, lists, messages and history in one file. Passwords and account keys are left out."
      >
        <Button size="sm" variant="quiet" disabled={busy} onClick={() => void download()}>
          {busy ? "Preparing" : "Download my data"}
        </Button>
      </SettingRow>
      {error ? <Notice tone="error">{error}</Notice> : null}
    </>
  );
}

/** What is kept, a copy of it, who is left out, and the way to delete it all.
 * The periods are the privacy page's, so the two cannot promise different things. */
export function YourData() {
  return (
    <>
      <DashboardPanel id="your-data" title="Your data">
        <div className="space-y-5">
          <SettingRow
            label="Everything we keep about you"
            hint="See it and change it on your profile."
          >
            <TextLink href="/profile">Open your profile</TextLink>
          </SettingRow>
          <Download />
        </div>
      </DashboardPanel>
      <DashboardPanel id="data-kept" title="What we keep, and how long">
        <div className="space-y-2 text-sm text-ink">
          <p>
            We keep your information while your account exists. When you delete your account we
            delete your profile, pipelines, saved companies and people, notes, drafts, send records
            and connected account keys within 30 days.
          </p>
          <p>
            Public company research is not personal to you and may be kept.{" "}
            <TextLink href="/privacy">Read the privacy page</TextLink>
          </p>
        </div>
      </DashboardPanel>
      <AlwaysLeaveOut />
      <DeleteAccount />
    </>
  );
}
