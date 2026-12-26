"use client";

import { MotionConfig } from "framer-motion";
import { useEffect, useState } from "react";

import { ensureValidAccessToken } from "@/lib/auth-native/browser";
import type { LandingPipeline } from "@/lib/landing/landing-copy";

import { Connectors } from "./Connectors";
import { Faq } from "./Faq";
import { Features } from "./Features";
import { FinalCta } from "./FinalCta";
import { Footer } from "./Footer";
import { Journeys } from "./Journeys";
import { LandingHero } from "./LandingHero";
import { Nav } from "./Nav";
import { SourceMarquee } from "./SourceMarquee";
import { Trust } from "./Trust";
import { useStartSearch } from "./useStartSearch";
import { Workflow } from "./Workflow";

export function LandingView() {
  const [pipeline, setPipeline] = useState<LandingPipeline>("founder");
  const [signedIn, setSignedIn] = useState(false);
  const search = useStartSearch(signedIn);

  // A native token is what middleware.ts admits to the app, so ask the same question here.
  useEffect(() => {
    let cancelled = false;
    ensureValidAccessToken()
      .then((token) => {
        if (!cancelled) setSignedIn(token !== null);
      })
      .catch(() => {
        // The page falls back to "Start free"; the route guards own session state.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="lp">
        <Nav signedIn={signedIn} />
        <main id="main-content">
          <LandingHero pipeline={pipeline} onPipelineChange={setPipeline} onSearch={search} />
          <SourceMarquee />
          <Workflow />
          <Features />
          <Connectors />
          <Journeys pipeline={pipeline} onPipelineChange={setPipeline} />
          <Trust />
          <Faq />
        </main>
        <Footer>
          <FinalCta pipeline={pipeline} onSearch={search} />
        </Footer>
      </div>
    </MotionConfig>
  );
}
