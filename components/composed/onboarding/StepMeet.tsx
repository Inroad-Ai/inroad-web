"use client";

import { useState, type ReactNode } from "react";

import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { useSuggestions } from "@/hooks/useSuggestions";
import { intentText as text, meetIntent, startingPlaces } from "@/lib/onboarding/meet";
import { addMeetPlace, type Place, type PlaceOffer } from "@/lib/onboarding/places";
import {
  addToText,
  fallbackSuggestions,
  shownSuggestions,
  suggestBody,
  type SuggestContext,
} from "@/lib/onboarding/suggest";
import { meetSummary } from "@/lib/onboarding/summary";

import { EffectsPanel } from "./EffectsPanel";
import { OnboardingFrame } from "./OnboardingFrame";
import { PlaceBox } from "./PlaceBox";
import { describedBy, Question } from "./Question";
import { SetupFooter } from "./SetupFooter";
import { SuggestionRow } from "./SuggestionRow";

const MAX = 200;
const WHO_HINT = "The role and field we search for.";
const WHY_HINT = "Each person is checked against this, and it shapes your first message.";
const WHERE_HINT = "People in these places rank higher.";

/** Step 4, Meet people: who, then why and where if they like. */
export function StepMeet({
  intent,
  offers,
  ask,
  hasResume,
  resumeCard,
  busy,
  error,
  onIntent,
  onBack,
  onFinish,
}: {
  intent: Record<string, unknown>;
  offers: PlaceOffer[];
  ask: SuggestContext;
  hasResume: boolean;
  resumeCard: ReactNode;
  busy: boolean;
  error: string | null;
  onIntent: (next: Record<string, unknown>) => void;
  onBack: () => void;
  onFinish: (intent: ReturnType<typeof meetIntent>) => void;
}) {
  const [who, setWho] = useState(() => text(intent, "who"));
  const [why, setWhy] = useState(() => text(intent, "why"));
  const [places, setPlaces] = useState(() => startingPlaces(intent));

  const save = (nextWho: string, nextWhy: string, nextPlaces: Place[]) => {
    setWho(nextWho);
    setWhy(nextWhy);
    setPlaces(nextPlaces);
    onIntent(meetIntent(nextWho, nextWhy, nextPlaces));
  };

  const summary = meetSummary({
    who,
    why,
    places: places.map((p) => p.name),
    hasResume,
  });
  const context = { about: ask.about, goal: ask.goal, who };
  const whoRemote = useSuggestions(ask.token, "who", suggestBody("who", context));
  const whyRemote = useSuggestions(ask.token, "why", suggestBody("why", context));
  const whoIdeas = shownSuggestions({
    remote: whoRemote,
    fallback: fallbackSuggestions("who", { who }),
    taken: who,
  });
  const whyIdeas = who.trim()
    ? shownSuggestions({
        remote: whyRemote,
        fallback: fallbackSuggestions("why", { who }),
        taken: why,
      })
    : [];

  return (
    <OnboardingFrame
      step={4}
      width="wide"
      title="Meet people"
      subtitle="Say who. We suggest the rest."
      panel={<EffectsPanel summary={summary} />}
      peek={{ label: "What this changes", line: summary.line }}
      footer={
        <SetupFooter
          onBack={onBack}
          label="Find people for me"
          disabled={!who.trim()}
          loading={busy}
          onNext={() => onFinish(meetIntent(who, why, places))}
        />
      }
    >
      <div className="grid gap-6">
        <Question id="meet-who" label="Who do you want to meet?" hint={WHO_HINT}>
          <Input
            id="meet-who"
            className="max-sm:text-base"
            placeholder="For example founders in fintech"
            maxLength={MAX}
            aria-describedby={describedBy("meet-who", WHO_HINT)}
            value={who}
            onChange={(event) => save(event.target.value, why, places)}
          />
          <SuggestionRow
            items={whoIdeas}
            onPick={(idea) => save(addToText(who, idea).slice(0, MAX), why, places)}
          />
        </Question>
        <Question id="meet-why" label="Why? (optional)" hint={WHY_HINT}>
          <Input
            id="meet-why"
            className="max-sm:text-base"
            placeholder="What you hope to get"
            maxLength={MAX}
            aria-describedby={describedBy("meet-why", WHY_HINT)}
            value={why}
            onChange={(event) => save(who, event.target.value, places)}
          />
          <SuggestionRow
            items={whyIdeas}
            onPick={(idea) => save(who, addToText(why, idea).slice(0, MAX), places)}
          />
        </Question>
        <Question id="meet-where" label="Where? (optional)" hint={WHERE_HINT}>
          <PlaceBox
            id="meet-where"
            describedBy={describedBy("meet-where", WHERE_HINT)}
            places={places}
            offers={offers}
            rule={addMeetPlace}
            onChange={(next) => save(who, why, next)}
          />
        </Question>
        {resumeCard}
        {error ? <Notice boxed>{error}</Notice> : null}
      </div>
    </OnboardingFrame>
  );
}
