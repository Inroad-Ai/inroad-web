"use client";

import { useRouter } from "next/navigation";

import { pageHref } from "@/lib/ledger/routes";
import { sessionStore } from "@/lib/ledger/session";
import { END, hasRun, progressAt, runs } from "@/lib/ledger/setup-run";
import { setupStore } from "@/lib/ledger/setup-store";
import type { PipelineKey } from "@/lib/ledger/types";
import { useStore } from "@/lib/ledger/use-store";

import { Button } from "../ui/Button";
import { Mark } from "../ui/Mark";

import { stepHref } from "./use-setup-nav";

/** After Leave setup. One press goes back to the same place. */
export function LeftScreen({ pipeline }: { pipeline: PipelineKey }) {
  const router = useRouter();
  const setup = useStore(setupStore);
  const session = useStore(sessionStore);
  const latest = session.started.at(-1);
  const goBack = () => {
    const { leftFrom } = setup;
    const about = leftFrom ? pipeline : (setup.current ?? pipeline);
    const run = runs.of(about).get();
    const latestStep = progressAt(run, Date.now()) >= END ? "first" : "live";
    const step = !hasRun(run) ? "say" : leftFrom || latestStep;
    router.push(stepHref(step, about));
  };
  return (
    <main className="lf">
      <Mark />
      <h1>Saved. See you soon</h1>
      <p className="ld">
        Everything is kept in this browser. You start where you stopped.
        {session.email ? ` You are signed in as ${session.email}.` : ""}
      </p>
      <Button look="primary" onClick={goBack}>
        Go back to setup
      </Button>
      {latest ? (
        <Button look="quiet" onClick={() => router.push(pageHref(latest, "home"))}>
          Open my pipeline
        </Button>
      ) : null}
    </main>
  );
}
