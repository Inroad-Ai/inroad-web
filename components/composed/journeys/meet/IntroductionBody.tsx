"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import type { Introduction } from "@/lib/api-client/meet-people";
import type { IntroLength, MeetGoalPeople } from "@/lib/api-client/meet-people";
import { firstNameOf } from "@/lib/data/connections-view";
import {
  bestToShow,
  changeMyIntroduction,
  secondsToSay,
  whatWorked,
} from "@/lib/data/meet-introduction";
import { actionError, saveMyIntroduction, writeMyIntroduction } from "@/lib/data/meet-people";
import { uniquePeople } from "@/lib/data/meet-people-view";
import { useCurrentUser } from "@/lib/workspace/goals";

import { IntroAskGive } from "./IntroAskGive";
import { IntroCard } from "./IntroCard";
import { IntroQuestions } from "./IntroQuestions";
import { IntroSound } from "./IntroSound";
import { MeetEmpty } from "./MeetEmpty";
import { MeetTrouble } from "./MeetTrouble";
import { IntroPractiseDialog } from "./IntroPractiseDialog";

const LENGTHS: { id: IntroLength; label: string; hint: string }[] = [
  { id: "one_line", label: "One line", hint: "In a message" },
  { id: "two_lines", label: "Two lines", hint: "At an event" },
  { id: "half_minute", label: "Half a minute", hint: "In a call" },
];

const FRAME = "grid items-start gap-5 lg:grid-cols-main-side";

/** The shapes of the switch, the card, the chips and the box. */
function ShapeOfWords() {
  return (
    <div className="grid gap-4">
      <Skeleton className="h-16 !rounded-card" />
      <Skeleton className="h-64 !rounded-card" />
      <div className="flex flex-wrap gap-2">
        {["As written", "Warmer", "Less about work", "Say it simpler"].map((chip) => (
          <Skeleton key={chip} className="h-9 w-24 !rounded-sm" />
        ))}
      </div>
      <Skeleton className="h-12 !rounded-sm" />
    </div>
  );
}

function ShapeOfSide() {
  return (
    <div className="grid content-start gap-4">
      <Skeleton className="h-48 !rounded-card" />
      <Skeleton className="h-40 !rounded-card" />
    </div>
  );
}

export function IntroductionLoading({ note }: { note?: string }) {
  return (
    <div className={FRAME} aria-busy="true" aria-label="Loading">
      <div className="grid gap-4">
        <ShapeOfWords />
        {note ? (
          <p role="status" className="text-sm text-ink-muted">
            {note}
          </p>
        ) : null}
      </div>
      <ShapeOfSide />
    </div>
  );
}

const EXAMPLE: Record<IntroLength, string> = {
  one_line: "I run a small bakery and teach evening bread classes.",
  two_lines:
    "I run a small bakery and teach evening bread classes. I am learning how other owners train new staff.",
  half_minute:
    "I run a small bakery and teach evening bread classes. I started with one oven and now have a team of four. I am learning how other owners train new staff, so I like to hear what worked for them.",
};

/** What the three lengths look like, in the words of somebody made up. */
function IntroExample() {
  return (
    <div className="grid gap-3">
      <p className="text-sm text-ink-muted">An example, not about you</p>
      {LENGTHS.map(({ id, label, hint }) => (
        <div key={id} className="rounded-card border border-line p-3">
          <p className="text-xs text-ink-muted">
            {label}, {hint.toLowerCase()}
          </p>
          <p className="mt-1 text-sm text-ink">{EXAMPLE[id]}</p>
        </div>
      ))}
    </div>
  );
}

interface Preview {
  wish: string;
  text: string;
}

/** The switch, the card, ways to change it, and what goes with it. */
export function IntroductionBody({
  goalId,
  intro,
  people: found,
  onShown,
}: {
  goalId: string;
  intro: Introduction;
  people: MeetGoalPeople | null;
  /** The words on the card, for the read out button in the header. */
  onShown: (text: string | null) => void;
}) {
  const { fullName } = useCurrentUser();
  const [length, setLength] = useState<IntroLength>("two_lines");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [practise, setPractise] = useState<{ question?: string; text: string }[] | null>(null);
  const [busy, setBusy] = useState<"write" | "save" | "change" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  const written = LENGTHS.some(({ id }) => intro[id]);
  const text = preview?.text ?? intro[length] ?? "";

  useEffect(() => {
    onShown(text || null);
    return () => onShown(null);
  }, [text, onShown]);

  async function run(kind: "write" | "save" | "change", work: () => Promise<void>) {
    setBusy(kind);
    setError(null);
    setNote(null);
    try {
      await work();
      return true;
    } catch (caught) {
      setError(actionError(caught));
      return false;
    } finally {
      setBusy(null);
    }
  }

  const write = (replace: boolean) =>
    run("write", async () => {
      await writeMyIntroduction(goalId, replace);
      setPreview(null);
      setConfirming(false);
    });

  const save = (value: string) =>
    run("save", async () => {
      await saveMyIntroduction(goalId, { [length]: value });
      setPreview(null);
      setNote("Saved.");
    });

  const change = (wish: string) =>
    run("change", async () => {
      setPreview({ wish, text: await changeMyIntroduction(goalId, length, wish) });
    });

  async function copy() {
    setError(null);
    try {
      await navigator.clipboard.writeText(text);
      setNote("Copied.");
    } catch {
      setNote("Could not copy. Select the words and copy them yourself.");
    }
  }

  if (!written) {
    if (busy === "write") return <IntroductionLoading note="Writing your three lengths." />;
    // Missing from an API that does not send it yet, which must not read as "no".
    const known = intro.enough_known !== false;
    return (
      <div className="grid grid-cols-1 min-w-0 gap-4">
        {!known ? (
          <MeetTrouble
            title="We know too little about you to write this"
            action={
              <Button href="/profile?edit=all" size="sm" className="max-sm:h-11">
                Add your work or skills
              </Button>
            }
          >
            Your profile has no work, skills, education or summary yet. Add one of them, then come
            back here.
          </MeetTrouble>
        ) : error ? (
          <MeetTrouble title="Your introduction was not written">{error}</MeetTrouble>
        ) : null}
        <MeetEmpty
          icon="user"
          title="No introduction yet"
          action={
            known ? (
              <Button type="button" className="max-sm:h-11" onClick={() => void write(false)}>
                Write all three
              </Button>
            ) : null
          }
          preview={<IntroExample />}
        >
          A short, true answer to what you do, in three lengths, from facts you confirmed.
        </MeetEmpty>
      </div>
    );
  }

  const people = found ? uniquePeople(found) : [];
  const best = bestToShow(people);
  const worked = whatWorked(people);
  const questions = (intro.they_may_ask ?? []).slice(0, 3);

  return (
    <div className={FRAME}>
      <div className="grid min-w-0 grid-cols-1 content-start gap-4">
        {error ? <MeetTrouble title="That did not work">{error}</MeetTrouble> : null}
        {intro.facts_changed ? (
          <Panel tone="accent">
            <p className="text-sm text-ink">Your facts changed. Write it again?</p>
            <p className="text-sm text-ink-muted">Words you changed yourself stay as they are.</p>
            <Button
              type="button"
              size="sm"
              className="mt-3 max-sm:h-11"
              loading={busy === "write"}
              disabled={busy !== null}
              onClick={() => void write(false)}
            >
              Write it again
            </Button>
          </Panel>
        ) : null}
        <div
          role="group"
          aria-label="Length"
          className="grid grid-cols-3 gap-0.5 rounded-card bg-surface-raised p-1"
        >
          {LENGTHS.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={length === option.id}
              disabled={busy !== null}
              onClick={() => {
                setLength(option.id);
                setPreview(null);
                setNote(null);
              }}
              className={`min-h-14 rounded-md px-3 py-1.5 text-left text-sm max-sm:px-2 ${
                length === option.id
                  ? "bg-surface font-sans-semibold text-ink shadow-sm"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <span className="block">{option.label}</span>
              <span className="block text-xs font-sans-regular text-ink-muted">{option.hint}</span>
            </button>
          ))}
        </div>
        <IntroCard
          key={length}
          userName={fullName || "You"}
          text={text}
          preview={preview !== null}
          edited={intro.edited.includes(length)}
          busy={busy === "save"}
          onSave={save}
          onKeep={() => void save(text)}
          onBack={() => setPreview(null)}
          onCopy={() => void copy()}
          onPractise={() => setPractise([{ text }])}
        />
        {busy === "change" ? (
          <p role="status" className="text-sm text-ink-muted">
            Writing a new version.
          </p>
        ) : null}
        {note ? <Notice tone="neutral">{note}</Notice> : null}
        <IntroSound
          chosen={preview?.wish ?? null}
          disabled={busy !== null || !intro[length]}
          onChange={(wish) => void change(wish)}
          onAsWritten={() => setPreview(null)}
        />
        {questions.length ? (
          <IntroQuestions questions={questions} onPractise={setPractise} />
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="max-sm:h-11"
            loading={busy === "write"}
            disabled={busy !== null}
            onClick={() => void write(false)}
          >
            Write all again
          </Button>
          {intro.edited.length && !confirming ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="max-sm:h-11"
              onClick={() => setConfirming(true)}
            >
              Replace my own words too
            </Button>
          ) : null}
          {confirming ? (
            <>
              <Button
                type="button"
                size="sm"
                variant="quiet"
                className="border-solid max-sm:h-11"
                disabled={busy !== null}
                onClick={() => void write(true)}
              >
                Yes, replace them
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="max-sm:h-11"
                onClick={() => setConfirming(false)}
              >
                Keep them
              </Button>
            </>
          ) : null}
        </div>
      </div>
      <aside className="grid content-start gap-4" aria-label="With your introduction">
        {best && intro.one_line ? (
          <Panel title={`How ${firstNameOf(best.name)} would see it`}>
            <div className="rounded-card border border-accent-line/60 bg-surface p-4 text-sm text-ink shadow-sm">
              <p>Hi {firstNameOf(best.name)},</p>
              <p className="mt-2 break-words">{intro.one_line}</p>
            </div>
          </Panel>
        ) : null}
        <IntroAskGive goalId={goalId} ask={intro.you_ask ?? null} give={intro.you_give ?? null} />
        {worked ? (
          <Panel title="What worked">
            <p className="text-sm text-ink-muted">{worked}</p>
          </Panel>
        ) : null}
      </aside>
      {practise ? (
        <IntroPractiseDialog
          items={practise}
          target={secondsToSay(practise.map((item) => item.text).join(" "))}
          onClose={() => setPractise(null)}
        />
      ) : null}
    </div>
  );
}
