"use client";

import { useRef } from "react";

import { copyText } from "@/lib/ledger/own-files";
import { closePopover, showToast, togglePopover } from "@/lib/ledger/ui-store";
import { TEAM_NOTE } from "@/lib/ledger/work-done";

import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Popover } from "../ui/Popover";

/** The good news as a short text, to send from the person's own email or to paste anywhere. */
export function TellTeam() {
  const anchor = useRef<HTMLSpanElement>(null);
  const [subject = "", ...rest] = TEAM_NOTE.split("\n");
  const copy = async () => {
    closePopover();
    showToast((await copyText(TEAM_NOTE)) ? "Copied" : "Your browser does not let us copy");
  };
  return (
    <>
      <span ref={anchor}>
        <Button
          icon="send"
          aria-label="Tell my team"
          aria-haspopup="dialog"
          onClick={() => togglePopover("tell-team")}
        >
          Tell my team
        </Button>
      </span>
      <Popover id="tell-team" anchor={anchor} align="end" className="wide" label="Tell my team">
        <p className="tnt">{rest.join("\n").trim()}</p>
        <button
          type="button"
          onClick={() => {
            closePopover();
            const body = encodeURIComponent(rest.join("\n").trim());
            window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${body}`;
          }}
        >
          <Icon name="mail" size={15} />
          Open in my email
        </button>
        <button type="button" onClick={copy}>
          <Icon name="copy" size={15} />
          Copy the text
        </button>
      </Popover>
    </>
  );
}
