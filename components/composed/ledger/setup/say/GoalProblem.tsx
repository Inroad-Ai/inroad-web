"use client";

import { FILE_LIMIT_MB } from "@/lib/ledger/setup-checks";
import { findLink } from "@/lib/ledger/setup-guess";
import { DAILY_STARTS } from "@/lib/ledger/setup-store";

import { Button } from "../../ui/Button";
import { Notice } from "../../ui/Notice";

import type { Goal } from "./use-goal";

const pickFile = () => document.getElementById("goal-file")?.click();

/** What went wrong with the box, and the one thing that puts it right. */
export function GoalProblem({ goal, offline }: { goal: Goal; offline: boolean }) {
  const { issue, draft, badFile, meant } = goal;
  if (offline)
    return (
      <Notice tone="am" icon="wifi" title="You are offline">
        Your words are kept on this computer. You can start as soon as you are back.
      </Notice>
    );
  switch (issue) {
    case "badlink":
      return (
        <Notice
          tone="rd"
          icon="alert"
          title={`We could not find ${findLink(draft.text)}`}
          actions={
            meant ? (
              <Button
                onClick={() =>
                  goal.submit({
                    ...draft,
                    text: draft.text.replace(new RegExp(findLink(draft.text), "i"), meant),
                  })
                }
              >{`Did you mean ${meant}?`}</Button>
            ) : null
          }
        >
          Check the spelling, or say what you sell in your own words.
        </Notice>
      );
    case "badfile":
      return (
        <Notice
          tone="rd"
          icon="alert"
          title="We cannot read this file"
          actions={<Button onClick={pickFile}>Choose another file</Button>}
        >
          {badFile.name} is not a PDF or Word file with text in it. Add one of those, or type two
          lines about yourself.
        </Notice>
      );
    case "big":
      return (
        <Notice
          tone="rd"
          icon="alert"
          title="This file is too large"
          actions={<Button onClick={pickFile}>Choose another file</Button>}
        >
          The limit is {FILE_LIMIT_MB} MB. Yours is {badFile.size}.
        </Notice>
      );
    case "failed":
      return (
        <Notice
          tone="rd"
          icon="alert"
          title="We could not start"
          actions={<Button onClick={() => goal.submit()}>Try again</Button>}
        >
          Your words are still here. Nothing was lost.
        </Notice>
      );
    case "limit":
      return (
        <Notice
          tone="am"
          icon="clock"
          title={`You used your ${DAILY_STARTS} free starts for today`}
          actions={<Button onClick={goal.openResults}>Open my results</Button>}
        >
          More open at midnight. You can still change and read what you already have.
        </Notice>
      );
    case "other":
      return (
        <Notice
          tone="bl"
          icon="info"
          title="We read this as Find customers"
          actions={<Button onClick={() => goal.setIssue("vague")}>No, something else</Button>}
        >
          You want paid work. Finding clients works the same way as finding customers.
        </Notice>
      );
    default:
      return null;
  }
}
