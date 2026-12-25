"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { landingPathHref, rememberLandingText } from "@/lib/journeys/landing-path";
import { HERO_NOTE, LANDING, type LandingPipeline } from "@/lib/landing/landing-copy";
import { MAX_ANSWER } from "@/lib/onboarding/intake";

export function LandingHero({ pipeline }: { pipeline: LandingPipeline }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const { hero } = LANDING[pipeline];

  function submit(event: FormEvent) {
    event.preventDefault();
    rememberLandingText(text);
    router.push(landingPathHref(pipeline));
  }

  return (
    <section className="mx-auto max-w-4xl px-4 pb-12 pt-14 text-center sm:px-8 sm:pt-20">
      <h1 className="text-balance text-4xl font-sans-bold tracking-tight text-ink sm:text-6xl lg:text-7xl">
        {hero.title}
      </h1>
      <p className="mx-auto mt-5 max-w-2xl text-pretty text-lg text-ink-muted">{hero.lede}</p>
      <form
        onSubmit={submit}
        className="mx-auto mt-8 flex max-w-2xl flex-col gap-2 rounded-card border border-accent-line bg-paper p-2 shadow-pop focus-within:ring-[3px] focus-within:ring-accent/20 sm:flex-row"
      >
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-label={hero.placeholder}
          placeholder={hero.placeholder}
          maxLength={MAX_ANSWER}
          className="h-11 min-w-0 flex-1 border-0 bg-transparent px-3 text-base text-ink outline-none"
        />
        <Button type="submit" size="lg">
          {hero.cta}
        </Button>
      </form>
      <p className="mt-4 text-sm text-ink-muted">{HERO_NOTE}</p>
    </section>
  );
}
