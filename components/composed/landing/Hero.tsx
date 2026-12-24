import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { HERO } from "@/lib/landing/landing-copy";
import { SECTION_IDS } from "@/lib/landing/sections";

import { ProductView } from "./ProductView";

export function Hero() {
  return (
    <section id={SECTION_IDS.top} className="px-4 pb-16 pt-14 text-center sm:px-8 sm:pt-20">
      <Eyebrow>{HERO.eyebrow}</Eyebrow>
      <h1 className="mx-auto mt-4 max-w-3xl text-balance font-display text-hero text-ink">
        {HERO.title}
      </h1>
      <p className="mx-auto mt-5 max-w-xl text-lg text-ink-muted">{HERO.lede}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button href="/signup" size="lg">
          Start free
        </Button>
        <Button href="/login" variant="quiet" size="lg">
          Sign in
        </Button>
      </div>
      <div className="mt-14">
        <ProductView />
      </div>
    </section>
  );
}
