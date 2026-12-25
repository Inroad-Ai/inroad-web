"use client";

import { useEffect, useState } from "react";

import { APPS as LINKS } from "@/lib/ledger/connections-data";
import { connect, connectionStores, stateOf } from "@/lib/ledger/connections-store";
import { copyText } from "@/lib/ledger/own-files";
import { deliver, saveOpenLetter } from "@/lib/ledger/setup-deliver";
import { letterText } from "@/lib/ledger/setup-letters";
import { patchLetter } from "@/lib/ledger/setup-run";
import { note } from "@/lib/ledger/setup-send";
import { patchSetup } from "@/lib/ledger/setup-store";
import type { PipelineKey } from "@/lib/ledger/types";
import { closePanel, showToast } from "@/lib/ledger/ui-store";
import { markSeen } from "@/lib/ledger/work-home";
import { sayTime } from "@/lib/ledger/work-write";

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

/** The pipeline may have lost its Gmail before. Then this brings it back. */
function link(pipeline: PipelineKey, name: string): void {
  const app = LINKS.find((entry) => entry.name === name);
  if (app && stateOf(connectionStores.of(pipeline).get(), app) !== "on")
    connect(
      pipeline,
      app,
      app.uses.map((use) => use.id),
      Date.now(),
    );
  else note(pipeline, `You connected ${name}`, "We send from your own address");
}

/** Connects an email address, then sends the message that was waiting for it. */
export function ConnectPanel({ arg: sendAt = "" }: LayerProps) {
  const { pipeline, settle } = useSetupScreen();
  const [app, setApp] = useState<(typeof APPS)[number] | null>(null);
  useEffect(() => {
    if (!app) return;
    const timer = window.setTimeout(() => {
      patchSetup({ mail: app });
      link(pipeline, app);
      markSeen(pipeline, "Connect your email");
      closePanel();
      deliver(pipeline, sendAt);
      settle("first");
    }, WAIT);
    return () => window.clearTimeout(timer);
  }, [app, pipeline, sendAt, settle]);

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
        {sendAt
          ? `Your message is planned for ${sayTime(sendAt).replace(/^on /, "")} as soon as this is done.`
          : "Your message goes out as soon as this is done."}{" "}
        In this preview no real mailbox is opened.
      </p>
    </SidePanel>
  );
}
