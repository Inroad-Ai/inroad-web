"use client";

import { MotionConfig } from "framer-motion";
import { useEffect, useState } from "react";

import { ensureValidAccessToken } from "@/lib/auth-native/browser";
import { FEATURES } from "@/lib/features";
import { parseLandingPath, readLandingText } from "@/lib/journeys/landing-path";
import type { LandingPipeline } from "@/lib/landing/landing-copy";

import { Connectors } from "./Connectors";
import { Faq } from "./Faq";
import { Features } from "./Features";
import { FinalCta } from "./FinalCta";
import { Footer } from "./Footer";
import { Journeys } from "./Journeys";
import { LandingHero } from "./LandingHero";
import { Nav } from "./Nav";
import { Pricing } from "./Pricing";
import { SourceMarquee } from "./SourceMarquee";
import { Trust } from "./Trust";
import { useStartSearch } from "./useStartSearch";
import { Workflow } from "./Workflow";

export function LandingView() {
  const [pipeline, setPipeline] = useState<LandingPipeline>("founder");
  const [text, setText] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const search = useStartSearch(signedIn);

  // "Change" on sign-up comes back here with the goal; what was typed for it is still kept.
  useEffect(() => {
    const path = parseLandingPath(new URLSearchParams(window.location.search).get("path"));
    if (!path) return;
    setPipeline(path as LandingPipeline);
    setText(readLandingText(path));
  }, []);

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
          <LandingHero
            pipeline={pipeline}
            text={text}
            onPipelineChange={setPipeline}
            onTextChange={setText}
            onSearch={search}
          />
          <SourceMarquee />
          <Workflow pipeline={pipeline} />
          <Features />
          <Connectors />
          <Journeys pipeline={pipeline} onPipelineChange={setPipeline} />
          <Trust />
          {FEATURES.pricing ? <Pricing signedIn={signedIn} /> : null}
          <Faq />
        </main>
        <Footer>
          <FinalCta pipeline={pipeline} onSearch={search} />
        </Footer>
      </div>
    </MotionConfig>
  );
}
