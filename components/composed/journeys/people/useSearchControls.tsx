"use client";

import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import { SearchAsWideAsItGets, findMore } from "@/lib/data/meet-people";
import { intentFrom } from "@/lib/data/meet-people-view";
import type { Goal } from "@/lib/workspace/types";

import { BriefDialog, RefineDialog } from "./MeetDialogs";
import { useAction } from "./useAction";
import type { MeetFrame } from "./useMeetFrame";

/** The two things done to a search: find more, and change who it looks for. `buttons` go
 * in the page header, `below` at the top of the page (messages and the dialogs). */
export function useSearchControls(
  goal: Goal,
  frame: MeetFrame,
  /** How much "Find more people" stands out: quiet where the page has its own next step. */
  tone: "primary" | "quiet" = "primary",
  size: "sm" | "md" = "sm",
): { buttons: ReactNode; find: ReactNode; below: ReactNode; change: () => void } {
  const [dialog, setDialog] = useState<"edit" | "refine" | null>(null);
  const [asWide, setAsWide] = useState<string | null>(null);
  const action = useAction();
  const running = frame.running ? frame.run : null;

  const more = () =>
    action.run(async () => {
      try {
        await findMore(goal.id);
        setAsWide(null);
      } catch (caught) {
        if (caught instanceof SearchAsWideAsItGets) {
          setAsWide(caught.message);
          return;
        }
        throw caught;
      }
    });

  const change = () => setDialog("refine");
  const find = frame.run ? (
    <Button
      size={size}
      variant={tone}
      className="border-solid max-sm:h-11"
      icon={<Ic n="search" size="s" />}
      loading={action.busy}
      disabled={frame.running}
      onClick={() => void more()}
    >
      Find more people
    </Button>
  ) : null;

  return {
    change,
    find,
    buttons: (
      <>
        <Button
          size="sm"
          variant="quiet"
          className="border-solid max-sm:hidden"
          icon={<Ic n="sliders" size="s" />}
          onClick={change}
        >
          Change who you look for
        </Button>
        {find}
      </>
    ),
    below: (
      <>
        {asWide ? (
          <div className="flex flex-wrap items-center gap-3 rounded-card border border-line px-4 py-3 text-sm text-ink">
            <p className="min-w-0 flex-1">{asWide}</p>
            <Button
              size="xs"
              className="border-solid"
              variant="quiet"
              onClick={() => setDialog("edit")}
            >
              Change who or where
            </Button>
          </div>
        ) : null}
        {action.error ? <Notice boxed>{action.error}</Notice> : null}
        {dialog === "edit" ? (
          <BriefDialog goal={goal} running={running} onClose={() => setDialog(null)} />
        ) : null}
        {dialog === "refine" ? (
          <RefineDialog
            goal={goal}
            options={frame.run?.refine_options ?? []}
            running={running}
            onClose={() => setDialog(null)}
            onEdit={() => setDialog("edit")}
          />
        ) : null}
      </>
    ),
  };
}

/** Who the search looks for, in one quiet line. On a phone the way to change it sits beside
 * it, which leaves the page header to one button. */
export function LookingFor({ goal, onChange }: { goal: Goal; onChange: () => void }) {
  const intent = intentFrom(goal.intent);
  const line = [intent.who, intent.where?.join(", ")].filter(Boolean).join(" · ");
  return (
    <div className="flex items-center gap-3">
      <p
        className="min-w-0 flex-1 text-sm text-ink-muted max-sm:line-clamp-2 sm:truncate"
        title={line}
      >
        Looking for <span className="text-ink">{line}</span>
      </p>
      <Button
        variant="quiet"
        className="border-solid sm:hidden"
        icon={<Ic n="sliders" />}
        aria-label="Change who you look for"
        onClick={onChange}
      >
        Change
      </Button>
    </div>
  );
}
