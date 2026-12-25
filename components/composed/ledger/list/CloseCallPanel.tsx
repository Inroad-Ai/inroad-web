"use client";

import { useEffect, useState } from "react";

import { copyText } from "@/lib/ledger/own-files";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { assistantStore, connectAssistant } from "@/lib/ledger/work-assistant";

import { SidePanel } from "../overlays/SidePanel";
import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Notice } from "../ui/Notice";

const ADDRESS = "connect.inroad.example";
const CHECK_TIME = 1500;

/** How to read this pipeline from an AI assistant. */
export function CloseCallPanel() {
  const { pipeline, info } = usePipeline();
  const { connected } = useStore(assistantStore);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!checking) return;
    const timer = window.setTimeout(() => {
      setChecking(false);
      showToast("Your assistant is connected", connectAssistant(pipeline, true));
    }, CHECK_TIME);
    return () => window.clearTimeout(timer);
  }, [checking, pipeline]);

  const copy = async () => {
    const copied = await copyText(ADDRESS);
    showToast(copied ? "Address copied" : `Copy it by hand: ${ADDRESS}`);
  };

  return (
    <SidePanel
      title="Use InRoad in your AI assistant"
      footer={
        connected ? (
          <Button
            onClick={() =>
              showToast("Your assistant is disconnected", connectAssistant(pipeline, false))
            }
          >
            Disconnect it
          </Button>
        ) : (
          <Button look="primary" icon="check" disabled={checking} onClick={() => setChecking(true)}>
            {checking ? "Checking the connection" : "I pasted it, check now"}
          </Button>
        )
      }
    >
      {connected ? (
        <Notice tone="gr" icon="check" title="Connected">
          Ask your assistant about your {info.unit}. It sees what you see here.
        </Notice>
      ) : (
        <ol className="say3">
          <li>
            <i>1</i>
            <div>
              <b>Copy this address</b>
              <small>
                <code>{ADDRESS}</code>
              </small>
            </div>
            <Button small icon="copy" onClick={copy}>
              Copy
            </Button>
          </li>
          <li>
            <i>2</i>
            <div>
              <b>Open connectors in Claude or ChatGPT</b>
              <small>Settings, then Connectors, then Add</small>
            </div>
          </li>
          <li>
            <i>3</i>
            <div>
              <b>Paste it and sign in</b>
              <small>You choose what it can read</small>
            </div>
          </li>
        </ol>
      )}
      <h3>It can</h3>
      <ul className="wnt">
        <li>
          <Icon name="check" size={15} />
          <span>Read your {info.unit} and answers</span>
        </li>
        <li>
          <Icon name="check" size={15} />
          <span>
            Write {info.draftWord === "email" ? "an email" : `a ${info.draftWord}`} for you to read
            here
          </span>
        </li>
        <li className="no">
          <Icon name="x" size={15} />
          <span>It never sends anything. Only you do</span>
        </li>
      </ul>
    </SidePanel>
  );
}
