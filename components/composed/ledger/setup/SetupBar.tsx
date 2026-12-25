"use client";

import { setupStore } from "@/lib/ledger/setup-store";
import { END, hasRun, isRunning, progressAt, runs } from "@/lib/ledger/setup-run";
import { SETUP_STEPS } from "@/lib/ledger/routes";
import type { SetupStep } from "@/lib/ledger/routes";
import type { PipelineKey } from "@/lib/ledger/types";
import { openDialog, openPanel, showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Mark } from "../ui/Mark";

import { useNow } from "./use-now";
import { useOnline } from "./use-online";
import { useSaving } from "./use-saving";
import { useSetupNav } from "./use-setup-nav";

const NAMES: Record<SetupStep, string> = {
  say: "Say it",
  live: "See results",
  first: "First message",
};
const LEFT_OF: Record<SetupStep, SetupStep> = { say: "say", live: "say", first: "live" };

interface SetupBarProps {
  step: SetupStep;
  pipeline: PipelineKey;
  state: string;
  /** How far a reviewer's state pretends to be, as a place in the steps. */
  reached?: number;
}

export function SetupBar({ step, pipeline, state, reached = 0 }: SetupBarProps) {
  const setup = useStore(setupStore);
  const about = step === "say" ? (setup.current ?? pipeline) : pipeline;
  const run = useStore(runs.of(about));
  const running = run.startedAt > 0 && !run.halt;
  const now = useNow(running, 500);
  const [saves, check] = useSaving();
  const online = useOnline();
  const { go } = useSetupNav(about);
  const offline = !online || state === "offline";
  const unsaved = !saves || state === "nosave";
  const at = SETUP_STEPS.indexOf(step);
  const done = now > 0 && !isRunning(run, now) && progressAt(run, now) >= END;
  const max = Math.max(at, reached, hasRun(run) ? 1 : 0, done ? 2 : 0);

  const status = () => {
    if (offline)
      return (
        <>
          <Icon name="wifi" size={15} />
          Offline. Kept on this computer
        </>
      );
    if (unsaved)
      return (
        <>
          <Icon name="alert" size={15} />
          Not saved.{" "}
          <button
            type="button"
            className="lk"
            onClick={() =>
              showToast(
                check() ? "Saved" : "This browser still does not let us save. Try a normal window",
              )
            }
          >
            Try again
          </button>
        </>
      );
    return (
      <>
        <Icon name="cloud" size={15} />
        Saved
      </>
    );
  };

  return (
    <header className="tp">
      <div className="tl">
        <Mark />
        {step === "say" ? null : (
          <button type="button" className="bk" onClick={() => go(LEFT_OF[step])}>
            <Icon name="undo" size={16} />
            Back
          </button>
        )}
      </div>
      <nav aria-label="Setup steps">
        <ol className="sp">
          {SETUP_STEPS.map((name, index) => (
            <li key={name}>
              <button
                type="button"
                disabled={index > max}
                aria-current={index === at ? "step" : undefined}
                className={index === at ? "on" : index <= max ? "dn" : ""}
                onClick={() => (index === at ? undefined : go(name))}
              >
                <i>{index < max && index !== at ? <Icon name="check" size={12} /> : index + 1}</i>
                {NAMES[name]}
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <div className="tr">
        <span className={`sv ${offline || unsaved ? "bad" : ""}`} role="status">
          {status()}
        </span>
        <Button icon="chat" aria-label="Ask InRoad" onClick={() => openPanel("ask")}>
          Ask InRoad
        </Button>
        <Button
          look="quiet"
          onClick={() => openDialog("leave", step === "live" && running && !done ? "running" : "")}
        >
          Leave setup
        </Button>
      </div>
    </header>
  );
}
