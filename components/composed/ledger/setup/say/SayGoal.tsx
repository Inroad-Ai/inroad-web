"use client";

import { useState } from "react";

import { INFO } from "@/lib/ledger/data";
import { twoWishes } from "@/lib/ledger/setup-guess";
import { SPOKEN } from "@/lib/ledger/setup-seeds";
import { PIPELINE_KEYS } from "@/lib/ledger/types";
import type { PipelineKey } from "@/lib/ledger/types";

import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";
import { Notice } from "../../ui/Notice";
import { ExampleCard } from "../ExampleCard";
import { LeftScreen } from "../LeftScreen";
import type { SetupPageProps } from "../page-props";
import { SetupBar } from "../SetupBar";
import { SetupFrame } from "../SetupFrame";
import { exampleVoice, useDictation } from "../use-dictation";
import { useOnline } from "../use-online";

import { GoalBox } from "./GoalBox";
import { GoalProblem } from "./GoalProblem";
import { GoalWelcome } from "./GoalWelcome";
import { PipelineCards } from "./PipelineCards";
import { useGoal } from "./use-goal";
import { VoiceBox } from "./VoiceBox";

const PROMISES = [
  ["clock", "Results start to show right away"],
  ["link", "Every fact shows where it came from"],
  ["send", "Nothing is sent until you say yes"],
] as const;

export function SayGoal(props: SetupPageProps) {
  const { pipeline: asked, state } = props;
  const goal = useGoal(props);
  const { draft, issue, pipeline } = goal;
  const online = useOnline();
  const [looking, setLooking] = useState<PipelineKey | null>(null);
  const spoken = SPOKEN[pipeline ?? "find"];
  const dictation = useDictation(
    spoken,
    state === "voice"
      ? exampleVoice(spoken)
      : state === "nomic"
        ? { phase: "blocked", words: "", maybe: "", example: false }
        : undefined,
  );
  const offline = !online || state === "offline";
  const second = state === "second";
  const [title, sub] = {
    vague: [
      "What do you want most right now?",
      `Your words were “${draft.text}”. One tap is enough.`,
    ],
    both: [
      "You asked for two things. Which one first?",
      "We keep the other one and offer it after.",
    ],
    other: ["What should we work on first?", ""],
    second: [
      "What should we work on next?",
      "Say it in one line. Your other pipeline keeps running.",
    ],
    "": [
      "What should we work on first?",
      "One line is enough. You can also talk, paste a link or add a file.",
    ],
  }[issue === "vague" || issue === "both" || issue === "other" ? issue : second ? "second" : ""];

  if (state === "left")
    return (
      <SetupFrame pipeline={asked ?? "find"}>
        <LeftScreen pipeline={asked ?? "find"} />
      </SetupFrame>
    );

  const wishes = issue === "both" ? twoWishes(draft.text) : null;
  const mine: PipelineKey[] = goal.session.started.length ? goal.session.started : ["find"];
  const others = PIPELINE_KEYS.filter((key) => !second || key === asked || !mine.includes(key));
  const cards = wishes
    ? wishes.map(({ pipeline: key, words }) => ({ key, text: `You wrote “${words}”` }))
    : (others.length ? others : PIPELINE_KEYS).map((key) => ({ key, text: INFO[key].oneLine }));
  const starts = issue === "vague" || issue === "both";
  const list = (
    <PipelineCards
      cards={cards}
      chosen={starts ? null : pipeline}
      starts={starts}
      onPick={goal.pick}
      onLook={setLooking}
    />
  );

  return (
    <SetupFrame pipeline={pipeline ?? "find"}>
      <SetupBar
        step="say"
        pipeline={pipeline ?? "find"}
        state={state}
        reached={{ back: 2, limit: 2, backrun: 1 }[state] ?? 0}
      />
      <main className="say">
        <section className="sy">
          <GoalWelcome goal={goal} state={state} />
          <h1>{title}</h1>
          {sub ? <p className="ld">{sub}</p> : null}
          {starts ? list : null}
          {issue === "both" ? null : dictation.open ? (
            <VoiceBox
              voice={dictation.voice}
              onCancel={dictation.cancel}
              onUse={() => goal.setText(`${draft.text} ${dictation.take()}`.trim())}
            />
          ) : (
            <GoalBox
              draft={draft}
              pipeline={pipeline}
              guessed={!draft.picked && goal.guess !== null && draft.text.trim() !== ""}
              wrong={issue === "badlink" || issue === "badfile"}
              blocked={offline || issue === "limit" || issue === "vague"}
              onText={goal.setText}
              onFile={goal.addFile}
              onRemoveFile={() => goal.change({ file: null })}
              onSpeak={dictation.start}
              onSubmit={() => goal.submit()}
            />
          )}
          {dictation.voice.phase === "blocked" ? (
            <Notice
              tone="am"
              icon="micoff"
              title="Your browser blocked the microphone"
              actions={<Button onClick={dictation.start}>Try again</Button>}
            >
              Allow it from the address bar, or just type.
            </Notice>
          ) : null}
          {dictation.voice.phase === "quiet" ? (
            <Notice
              tone="am"
              icon="mic"
              title="We did not hear anything"
              actions={<Button onClick={dictation.start}>Try again</Button>}
            >
              Speak a little closer, or just type.
            </Notice>
          ) : null}
          <GoalProblem goal={goal} offline={offline} />
          {starts || issue === "other" ? null : (
            <>
              <h2 className="h2">{draft.picked ? "Your pipeline" : "Or pick one to start"}</h2>
              {list}
            </>
          )}
          <p className="fn">
            Not ready?{" "}
            <button type="button" className="lk" onClick={() => goal.openHome(pipeline ?? "find")}>
              Look around with example data
            </button>{" "}
            first. You can start your own any time.
          </p>
        </section>
        <aside className="sd" aria-label="Example">
          <h2 className="h2">What you will get</h2>
          <ExampleCard small pipeline={looking ?? pipeline ?? (second ? "job" : "find")} />
          <ul className="pr">
            {PROMISES.map(([icon, text]) => (
              <li key={text}>
                <Icon name={icon} size={15} />
                {text}
              </li>
            ))}
          </ul>
        </aside>
      </main>
    </SetupFrame>
  );
}
