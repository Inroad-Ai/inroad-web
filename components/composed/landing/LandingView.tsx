"use client";

import { useState } from "react";

import type { LandingPipeline } from "@/lib/landing/landing-copy";

import { Footer } from "./Footer";
import { FourPoints } from "./FourPoints";
import { FourWays } from "./FourWays";
import { LandingHero } from "./LandingHero";
import { Nav } from "./Nav";
import { ProofExample } from "./ProofExample";

export function LandingView() {
  const [pipeline, setPipeline] = useState<LandingPipeline>("founder");

  return (
    <div className="bg-paper">
      <Nav pipeline={pipeline} onPipelineChange={setPipeline} />
      <main
        id="main-content"
        className="bg-[radial-gradient(ellipse_at_top,rgb(var(--color-accent-subtle)),transparent_60%)]"
      >
        <LandingHero pipeline={pipeline} />
        <ProofExample pipeline={pipeline} />
        <FourWays active={pipeline} />
        <FourPoints />
      </main>
      <Footer />
    </div>
  );
}
