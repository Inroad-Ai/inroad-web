"use client";

import { useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { INFO } from "@/lib/ledger/data";
import { pageHref, ROOT } from "@/lib/ledger/routes";
import { sessionStore } from "@/lib/ledger/session";
import { guessPipeline } from "@/lib/ledger/setup-guess";
import { patchSetup, setupStore } from "@/lib/ledger/setup-store";
import { PIPELINE_KEYS } from "@/lib/ledger/types";
import type { PipelineKey } from "@/lib/ledger/types";
import { openDialog } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { Button } from "../../ui/Button";
import { Mark } from "../../ui/Mark";
import type { SetupPageProps } from "../page-props";
import { SetupFrame } from "../SetupFrame";
import { useEnter } from "../use-enter";
import { stepHref } from "../use-setup-nav";

import { LandingBox } from "./LandingBox";
import { LandingExample } from "./LandingExample";
import { LandingWays } from "./LandingWays";

const HEAD: Record<PipelineKey, [string, string]> = {
  find: [
    "Get your first customers",
    "Paste your website. We find companies that need it now and write to them with you.",
  ],
  job: [
    "Get the job that fits you",
    "Add your resume. We find jobs you can really get and write to the person who hires.",
  ],
  meet: [
    "Meet the people you admire",
    "Say who. We find what you share and write a message they want to answer.",
  ],
  map: [
    "Know a market before the others",
    "Name a market. We count it, watch it and ask the people who know.",
  ],
};

export function Landing({ pipeline: asked }: SetupPageProps) {
  const router = useRouter();
  const enter = useEnter();
  const session = useStore(sessionStore);
  const setup = useStore(setupStore);
  const [pipeline, setPipeline] = useState<PipelineKey>(asked ?? "find");
  const latest = session.started.at(-1);
  const [title, sub] = HEAD[pipeline];

  const pick = (key: PipelineKey) => {
    setPipeline(key);
    window.history.replaceState(null, "", `${ROOT}?pipeline=${key}`);
  };
  const go = () => {
    const words = setup.text.trim();
    const guess = guessPipeline(words);
    patchSetup({ text: words, typedAt: Date.now(), picked: guess || !words ? null : pipeline });
    if (session.email) {
      if (words) enter(session.email);
      else router.push(stepHref("say", pipeline));
      return;
    }
    router.push(stepHref("start", guess ?? pipeline));
  };

  return (
    <SetupFrame pipeline={pipeline}>
      <div className="lnd">
        <header className="lt0">
          <span className="f1">
            <Mark size={28} />
            <b>InRoad</b>
          </span>
          <nav aria-label="Pipelines">
            {PIPELINE_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                className={key === pipeline ? "on" : ""}
                aria-pressed={key === pipeline}
                onClick={() => pick(key)}
              >
                {INFO[key].name}
              </button>
            ))}
          </nav>
          <span className="f1">
            {latest ? (
              <Button look="quiet" onClick={() => router.push(pageHref(latest, "home"))}>
                Open my pipeline
              </Button>
            ) : (
              <Button look="quiet" onClick={() => router.push(stepHref("start", pipeline))}>
                Sign in
              </Button>
            )}
            <Button look="primary" onClick={go}>
              Start free
            </Button>
          </span>
        </header>
        <main>
          <section className="lhe">
            <h1>{title}</h1>
            <p>{sub}</p>
            <LandingBox
              pipeline={pipeline}
              text={setup.text}
              onText={(text) => patchSetup({ text, picked: null })}
              onGo={go}
            />
            <p className="fn">Free to start. No card. Nothing is sent until you say yes.</p>
          </section>
          <LandingExample pipeline={pipeline} onStart={go} />
          <LandingWays
            pipeline={pipeline}
            onPick={(key) => {
              pick(key);
              window.scrollTo({ top: 0 });
            }}
          />
          <footer className="lft">
            <span className="f1">
              <Mark size={22} />
              <b>InRoad</b>
            </span>
            <span className="gx" />
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
            <button type="button" onClick={() => openDialog("help")}>
              Help
            </button>
            <Button look="primary" onClick={go}>
              Start free
            </Button>
          </footer>
        </main>
      </div>
    </SetupFrame>
  );
}
