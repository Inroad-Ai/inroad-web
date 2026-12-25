"use client";

import { STATES } from "@/lib/ledger/data";
import { couldRead, isExample } from "@/lib/ledger/setup-facts";
import { changedFact } from "@/lib/ledger/setup-own-facts";
import { HALTED } from "@/lib/ledger/setup-view";
import { reasonIndex, saidFacts } from "@/lib/ledger/setup-said";
import type { Run } from "@/lib/ledger/setup-run";
import type { PipelineKey } from "@/lib/ledger/types";

import { Bone } from "../../ui/Bone";
import { Chip } from "../../ui/Chip";

import { CheckLines } from "./CheckLines";
import type { CheckLine } from "./CheckLines";
import { MapCounts } from "./MapCounts";
import { Switches } from "./Switches";
import type { Live } from "./use-live";

const LEFT: Record<
  Exclude<PipelineKey, "map">,
  { title: string; from: number; lines: CheckLine[] }
> = {
  find: {
    title: "Your website, as a buyer sees it",
    from: 1,
    lines: [
      { text: "The first line says what you do", at: 1 },
      { text: "The price is easy to find", at: 2 },
      { text: "No customer is named. Buyers look for one", at: 2.8, weak: true },
    ],
  },
  job: {
    title: "What you can show",
    from: 1.4,
    lines: [
      { text: "Clinic booking app, team of three", at: 1.4 },
      { text: "Two rounds of user tests", at: 2.2 },
      { text: "No portfolio link. One of the 7 jobs asks for it", at: 3, weak: true },
    ],
  },
  meet: {
    title: "What you bring to the talk",
    from: 1.6,
    lines: [
      { text: "Five years of sensor data", at: 1.6 },
      { text: "You built a cleaning pipeline before", at: 3 },
    ],
  },
};
const RIGHT = {
  find: {
    title: "Who buys it",
    names: ["Support teams with AI agents", "AI consultants", "Banks and insurers"],
    hint: "Tap one to leave it out. The list below changes right away.",
  },
  job: {
    title: "Also fine for you?",
    names: ["Remote", "Part time", "Brand design"],
    hint: "Tap one to leave it out. The list below changes right away.",
  },
  meet: {
    title: "Why do you want to meet them?",
    names: STATES.meet.noSite.choices,
    hint: "We guessed. Your answer changes who we pick and how the message sounds.",
  },
};
/** What a person changed stands here in their own words, in the place of what we read. */
function ownLines(pipeline: PipelineKey, run: Run, lines: CheckLine[]): CheckLine[] {
  const fact = { find: null, job: 2, meet: 1, map: null }[pipeline];
  const mine = fact === null ? undefined : changedFact(pipeline, run, fact);
  const [first, ...rest] = lines;
  if (!mine || !first) return lines;
  return [{ ...first, text: mine }, ...(pipeline === "meet" ? [] : rest)];
}

const CHOICES_AT = { find: 1.6, job: 1.4, meet: 1.6 };

/** What we learnt about the person, next to the one choice that matters most. */
export function LiveExtra({ live }: { live: Live }) {
  const { pipeline, run, kind, at } = live;
  if (pipeline === "map") return <MapCounts live={live} />;
  const left = LEFT[pipeline];
  const right = RIGHT[pipeline];
  if (at < left.from || (pipeline === "find" && kind === "slow")) return null;
  const example = isExample(pipeline, run);
  const read = example && (pipeline === "meet" || couldRead(pipeline, run));
  const halted = HALTED.includes(kind);
  const reason = pipeline === "meet" ? (run.facts[2] ?? saidFacts("meet", run.text)[2]) : undefined;
  const why = reason === undefined ? run.why : reasonIndex(reason);
  const toggle = (index: number) =>
    live.patch({
      off: run.off.includes(index)
        ? run.off.filter((entry) => entry !== index)
        : [...run.off, index],
    });
  return (
    <section className="bxs rp">
      {read ? (
        <div>
          <h2>{left.title}</h2>
          <CheckLines lines={ownLines(pipeline, run, left.lines)} at={at} halted={halted} />
        </div>
      ) : null}
      <div className="who">
        <h2>
          {right.title} {example || pipeline === "meet" ? null : <Chip tone="no">Example</Chip>}
        </h2>
        {at >= CHOICES_AT[pipeline] ? (
          <>
            {pipeline === "meet" ? (
              <Switches
                names={right.names}
                isOn={(index) => why === index}
                onPress={(next) =>
                  next === why
                    ? undefined
                    : live.patch({
                        why: next,
                        facts: { ...run.facts, 2: right.names[next] ?? "" },
                      })
                }
              />
            ) : (
              <Switches
                several
                names={right.names}
                isOn={(index) => !run.off.includes(index)}
                onPress={toggle}
              />
            )}
            <small>
              {reason === undefined
                ? right.hint
                : `You said: ${reason}. Another answer changes who we pick and how the message sounds.`}
            </small>
          </>
        ) : halted ? (
          <small>Not checked yet</small>
        ) : (
          <>
            <Bone width="80%" />
            <Bone width="55%" />
          </>
        )}
      </div>
    </section>
  );
}
