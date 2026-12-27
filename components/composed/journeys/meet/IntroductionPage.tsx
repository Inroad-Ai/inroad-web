"use client";

import { useState } from "react";

import { ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { PageHeader } from "@/components/ui/PageHeader";
import { useReadAloud } from "@/hooks/useReadAloud";
import { useIntroduction, useMeetGoalPeople } from "@/lib/data/meet-people";

import { IntroductionBody, IntroductionLoading } from "./IntroductionBody";
import { MeetGate } from "./MeetGate";

function ReadOut({ text }: { text: string | null }) {
  const voice = useReadAloud(text);
  if (!voice.supported || !text) return null;
  const label = voice.speaking ? "Stop reading" : "Hear it read out";
  return (
    <Button
      type="button"
      variant="quiet"
      size="sm"
      className="border-solid max-sm:h-11 max-sm:w-11"
      icon={<Ic n={voice.speaking ? "stop" : "play"} size="s" />}
      onClick={voice.speaking ? voice.stop : voice.speak}
    >
      <span className="max-sm:sr-only">{label}</span>
    </Button>
  );
}

function Loaded({ goalId, onShown }: { goalId: string; onShown: (text: string | null) => void }) {
  const state = useIntroduction(goalId);
  const people = useMeetGoalPeople(goalId);
  if (state.status === "loading") return <IntroductionLoading />;
  if (state.status === "error") {
    return <ErrorBlock what="your introduction" message={state.message} onRetry={state.reload} />;
  }
  return (
    <IntroductionBody
      goalId={goalId}
      intro={state.data}
      // The side column waits for the people; the words do not.
      people={people.status === "ready" ? people.data : null}
      onShown={onShown}
    />
  );
}

export function IntroductionPage() {
  const [shown, setShown] = useState<string | null>(null);
  return (
    <Screen>
      <PageHeader
        title="Your introduction"
        icon="user"
        info="What you say when someone asks what you do."
        actions={<ReadOut text={shown} />}
      />
      <MeetGate>{(goal) => <Loaded key={goal.id} goalId={goal.id} onShown={setShown} />}</MeetGate>
    </Screen>
  );
}
