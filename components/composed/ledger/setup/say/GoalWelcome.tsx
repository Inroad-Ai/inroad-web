"use client";

import { useState } from "react";

import { INFO } from "@/lib/ledger/data";
import { siteOfEmail } from "@/lib/ledger/setup-checks";
import { asksOwn } from "@/lib/ledger/setup-own-facts";
import { isRunning, runs } from "@/lib/ledger/setup-run";
import { ALREADY_KNOWN } from "@/lib/ledger/setup-seeds";
import { cameBackLater, EXAMPLE_ACCOUNT, patchSetup, signature } from "@/lib/ledger/setup-store";
import { useStore } from "@/lib/ledger/use-store";

import { Button } from "../../ui/Button";
import { Face } from "../../ui/Face";
import { Notice } from "../../ui/Notice";
import { useNow } from "../use-now";

import type { Goal } from "./use-goal";

type Kind = "second" | "site" | "returned" | "welcome" | "";

/**
 * The line above the question: what we already know, or where the person left off. Once shown it
 * stays for the visit, so nothing moves under the mouse while the person types.
 */
export function GoalWelcome({ goal, state }: { goal: Goal; state: string }) {
  const { setup, session, draft } = goal;
  const now = useNow(false);
  const current = setup.current ?? goal.pipeline ?? "find";
  const run = useStore(runs.of(current));
  const email = session.email || EXAMPLE_ACCOUNT.find;
  const site = siteOfEmail(email);
  const mine = session.started[0] ?? "find";
  const mineRun = useStore(runs.of(mine));
  const person = signature(mine, session.email, setup.name, asksOwn(mine, mineRun));
  const first = person.split(" ")[0] ?? "";

  const returned = setup.current !== null && run.startedAt > 0 && run.text === draft.text.trim();
  const found = (): Kind => {
    if (state === "second") return "second";
    if (state === "notme" || state === "prior") return "site";
    if (state === "back" || state === "backrun" || (!state && returned)) return "returned";
    if (state === "welcome" || (!state && now > 0 && cameBackLater(setup, now))) return "welcome";
    return !state && session.email && site && !draft.text && !draft.file ? "site" : "";
  };
  const [kept, setKept] = useState<Kind>("");
  const kind = kept || found();
  if (kind !== kept) setKept(kind);

  if (kind === "second")
    return (
      <div className="you">
        <Face name={person || session.email || "You"} size={34} />
        <div>
          <b>{first ? `We already know you, ${first}` : "We already know you"}</b>
          <small>
            {person === INFO[mine].person
              ? ALREADY_KNOWN[mine]
              : "We use what you told us the first time."}{" "}
            We only ask for what is still missing.
          </small>
        </div>
        <Button onClick={() => goal.openHome(mine)}>Back to my pipeline</Button>
      </div>
    );
  if (kind === "site" && (state === "notme" || setup.notMe))
    return (
      <Notice
        tone="no"
        icon="check"
        title="Removed. We will not use it"
        actions={
          <button
            type="button"
            className="lk"
            onClick={() => {
              patchSetup({ notMe: false });
              if (state === "notme") goal.show("prior");
            }}
          >
            Undo
          </button>
        }
      >
        Tell us yourself below.
      </Notice>
    );
  if (kind === "returned")
    return (
      <Notice
        tone="bl"
        icon="info"
        title={
          state === "backrun" || (!state && now > 0 && isRunning(run, now))
            ? "We are still working on your request"
            : "Your results are still there"
        }
        actions={
          <Button icon="right" onClick={goal.openResults}>
            Go forward to results
          </Button>
        }
      >
        Change your words to start a new one. The old results stay. Or go forward to where you were.
      </Notice>
    );
  if (kind === "welcome")
    return (
      <Notice tone="bl" icon="clock" title={first ? `Welcome back, ${first}` : "Welcome back"}>
        You left after typing this. Nothing was lost.
      </Notice>
    );
  if (kind === "site")
    return (
      <div className="you">
        <Face name={person || email} size={34} />
        <div>
          <b>
            {site === "fernlight.example"
              ? "Is this you? Sara Malik, founder of Fernlight"
              : `Do you work at ${site}?`}
          </b>
          <small>From {site}, because your email ends with it. Nobody else sees this.</small>
        </div>
        <Button onClick={() => goal.submit({ text: site, picked: "find", file: null })}>
          Yes, use my website
        </Button>
        <Button look="quiet" onClick={() => patchSetup({ notMe: true })}>
          Not me
        </Button>
      </div>
    );
  return null;
}
