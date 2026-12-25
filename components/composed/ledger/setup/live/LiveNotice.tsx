"use client";

import { STATES } from "@/lib/ledger/data";
import { findLink } from "@/lib/ledger/setup-guess";
import { patchRun } from "@/lib/ledger/setup-run";
import { nothingText } from "@/lib/ledger/setup-view";

import { Button } from "../../ui/Button";
import { Notice } from "../../ui/Notice";

import type { Live } from "./use-live";

/** The one thing a person should know about the work right now, if there is one. */
export function LiveNotice({ live, email }: { live: Live; email: string }) {
  const { pipeline, kind, run, goOn, act } = live;
  const { blocked, sourceDown, failed } = STATES[pipeline];
  const resume = (
    <Button look="primary" onClick={() => goOn()}>
      Go on from here
    </Button>
  );
  if (kind === "blocked")
    return (
      <Notice
        tone="am"
        icon="alert"
        title={pipeline === "find" ? `We cannot open ${findLink(run.text)}` : blocked.title}
      >
        {blocked.text}
      </Notice>
    );
  if (kind === "offline")
    return (
      <Notice tone="am" icon="wifi" title="You are offline">
        What you see is saved. We go on by ourselves when you are back.
      </Notice>
    );
  if (kind === "none") {
    const { title, text } = nothingText(pipeline, run);
    return (
      <Notice tone="no" icon="search" title={title}>
        {text}
      </Notice>
    );
  }
  if (kind === "failed")
    return (
      <Notice tone="rd" icon="alert" title="We had to stop" actions={resume}>
        {failed} You do not need to type anything again.
      </Notice>
    );
  if (kind === "src")
    return (
      <Notice tone="no" icon="info" title={sourceDown.title}>
        {sourceDown.text}
      </Notice>
    );
  if (kind === "stopped")
    return (
      <Notice
        tone="no"
        icon="stop"
        title="You stopped it"
        actions={
          <>
            {resume}
            <Button onClick={live.changeRequest}>Change my request</Button>
          </>
        }
      >
        Everything found so far is kept.
      </Notice>
    );
  if (kind === "late" && !run.emailMe)
    return (
      <Notice
        tone="bl"
        icon="clock"
        title="This takes longer than usual"
        actions={
          <>
            <Button onClick={() => act(() => patchRun(pipeline, { emailMe: true }))}>
              Email me when it is ready
            </Button>
            <Button look="quiet" onClick={live.settle}>
              Stay here
            </Button>
          </>
        }
      >
        You can leave. We email you when your first message is ready.
      </Notice>
    );
  if (run.emailMe && live.working)
    return (
      <Notice
        tone="bl"
        icon="mail"
        title="You can leave. We tell you when it is ready"
        actions={
          <>
            <Button onClick={live.readLater}>Open my pipeline</Button>
            <Button look="quiet" onClick={() => patchRun(pipeline, { emailMe: false })}>
              Do not email me
            </Button>
          </>
        }
      >
        We write to {email || "your address"} when the first message is ready.
      </Notice>
    );
  return null;
}
