"use client";

import { useEffect, useState } from "react";

import { copyText } from "@/lib/ledger/own-files";
import { deliver, saveOpenLetter } from "@/lib/ledger/setup-deliver";
import type { Delivery } from "@/lib/ledger/setup-deliver";
import { letterText } from "@/lib/ledger/setup-letters";
import { patchLetter } from "@/lib/ledger/setup-run";
import { note } from "@/lib/ledger/setup-send";
import { patchSetup } from "@/lib/ledger/setup-store";
import { closePanel, showToast } from "@/lib/ledger/ui-store";
import { markSeen } from "@/lib/ledger/work-home";

import type { LayerProps } from "../../overlays/OverlayHost";
import { SidePanel } from "../../overlays/SidePanel";
import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";

import { useSetupScreen } from "./use-setup-screen";

const PROMISES = [
  "We send only what you approve",
  "We read replies to messages you sent from here, nothing else",
  "You can disconnect at any time",
];
const APPS = ["Gmail", "Outlook"] as const;
const WAIT = 1200;

/** Connects an email address, then sends the message that was waiting for it. */
export function ConnectPanel({ arg }: LayerProps) {
  const { pipeline, settle } = useSetupScreen();
  const [app, setApp] = useState<(typeof APPS)[number] | null>(null);
  const how: Delivery = arg === "later" ? "later" : "now";
  useEffect(() => {
    if (!app) return;
    const timer = window.setTimeout(() => {
      patchSetup({ mail: app });
      note(pipeline, `You connected ${app}`, "We send from your own address");
      markSeen(pipeline, "Connect your email");
      closePanel();
      deliver(pipeline, how);
      settle("first");
    }, WAIT);
    return () => window.clearTimeout(timer);
  }, [app, pipeline, how, settle]);

  const copy = async () => {
    const { text, row } = saveOpenLetter(pipeline);
    if (!text || !(await copyText(letterText(text))))
      return showToast("This browser does not let us copy. Select the text instead");
    patchLetter(pipeline, row, { copied: true });
    closePanel();
    showToast("Copied. Send it from your own email");
  };

  return (
    <SidePanel
      title="Connect your email to send"
      footer={
        <Button look="quiet" onClick={copy}>
          Not now, copy it instead
        </Button>
      }
    >
      <p>We send from your own address, so replies come to you.</p>
      <ul className="wr">
        {PROMISES.map((promise) => (
          <li key={promise}>
            <Icon name="check" size={15} />
            <span>{promise}</span>
          </li>
        ))}
      </ul>
      <div className="cnb">
        {APPS.map((name, index) => (
          <Button
            key={name}
            look={index === 0 ? "primary" : "plain"}
            wide
            icon="mail"
            disabled={app !== null}
            onClick={() => setApp(name)}
          >
            {app === name ? `Connecting ${name}` : `Connect ${name}`}
          </Button>
        ))}
      </div>
      <p className="mu" role="status">
        {how === "later"
          ? "Your message is planned for tomorrow at 09:00 as soon as this is done."
          : "Your message goes out as soon as this is done."}{" "}
        In this preview no real mailbox is opened.
      </p>
    </SidePanel>
  );
}
