"use client";

import { useState } from "react";

import { fullText } from "@/lib/ledger/draft-refine";
import { copyText } from "@/lib/ledger/own-files";
import { settingsStores } from "@/lib/ledger/settings-store";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import type { Message } from "@/lib/ledger/work";
import { endWith } from "@/lib/ledger/words-example";
import { wordsStores } from "@/lib/ledger/words-store";
import { takeBack } from "@/lib/ledger/work-write";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";

import { SendTimes } from "./SendTimes";

const TOMORROW = "Tomorrow 09:00";
const LATER = ["Today 16:00", "Tomorrow 14:00", "Wednesday 09:00", "Thursday 09:00"];

interface MailActionsProps {
  message: Message;
  /** False shows why this message may not go to them. */
  mayGo: () => boolean;
  onSend: (sendAt?: string) => void;
  onEdit: () => void;
}

/** What can be done with a finished message. Nothing leaves before one of these is pressed. */
export function MailActions({ message, mayGo, onSend, onEdit }: MailActionsProps) {
  const { pipeline } = usePipeline();
  const settings = useStore(settingsStores.of(pipeline));
  const words = useStore(wordsStores.of(pipeline));
  const [copied, setCopied] = useState(false);
  const { draft } = message;
  const copy = async (said: string) => {
    const done = await copyText(fullText(draft, endWith(words, settings).join("\n")));
    showToast(done ? said : "Your browser did not let us copy. Press Edit and copy it by hand");
    if (done) setCopied(true);
  };
  const edit = (
    <>
      <span className="gx" />
      <Button look="quiet" icon="edit" onClick={onEdit}>
        Edit
      </Button>
    </>
  );

  if (message.status === "scheduled") {
    return (
      <div className="mf">
        <Button look="primary" icon="send" onClick={() => onSend()}>
          Send it now
        </Button>
        <Button
          icon="undo"
          onClick={() => showToast("It waits for you again", takeBack(pipeline, message))}
        >
          Take it back
        </Button>
        {edit}
      </div>
    );
  }
  if (!draft.email) {
    return (
      <div className="mf">
        <Button
          look={copied ? "plain" : "primary"}
          icon="copy"
          onClick={() => {
            if (mayGo()) void copy("Copied. Paste it in their form or profile");
          }}
        >
          {copied ? "Copy it again" : "Copy the text"}
        </Button>
        <Button look={copied ? "primary" : "plain"} icon="check" onClick={() => onSend()}>
          I sent it myself
        </Button>
        {edit}
      </div>
    );
  }
  return (
    <div className="mf">
      <Button look="primary" icon="send" onClick={() => onSend()}>
        Send email
      </Button>
      <span className="spl">
        <Button icon="clock" onClick={() => onSend(TOMORROW)}>
          Send tomorrow 09:00
        </Button>
        <SendTimes id="sendlater" times={LATER} onPick={onSend} />
      </span>
      <Button icon="copy" onClick={() => copy("Copied")}>
        Copy
      </Button>
      {edit}
    </div>
  );
}
