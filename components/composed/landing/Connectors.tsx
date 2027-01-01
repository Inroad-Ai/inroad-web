"use client";

import Image from "next/image";
import { useState } from "react";

import { CONNECTORS, OWN_AI } from "@/lib/landing/landing-copy";

import { ConnectorHub } from "./ConnectorHub";
import { LandingIcon } from "./LandingIcon";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

export function Connectors() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  return (
    <section id="connectors" className="lp-section">
      <div className="lp-wrap">
        <SectionHeading
          index="03"
          eyebrow="Connectors"
          title="Works with the accounts"
          quiet="you already have."
        >
          Connect only what you want. Everything here can be disconnected at any time.
        </SectionHeading>

        <div className="lp-body grid gap-4">
          <div
            className="hidden md:block"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            <Reveal className="lp-card overflow-hidden">
              <ConnectorHub active={active} onActiveChange={setActive} paused={paused} />
            </Reveal>
          </div>

          <Reveal className="lp-grid sm:grid-cols-2 lg:grid-cols-4">
            {CONNECTORS.map((connector, index) => (
              <div key={connector.name} className="lp-cell p-5" data-active={index === active}>
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-chip border border-line bg-paper">
                    <Image
                      src={connector.logo}
                      alt=""
                      width={24}
                      height={24}
                      className="h-5 w-5 object-contain"
                      unoptimized
                    />
                  </span>
                  <div>
                    <h3 className="text-base font-sans-semibold">{connector.name}</h3>
                    <p className="text-xs text-ink-muted">{connector.how}</p>
                  </div>
                </div>
                <p className="mt-3 text-sm text-ink-muted">{connector.body}</p>
              </div>
            ))}
            <div
              className="lp-cell flex items-start gap-3 p-5 sm:col-span-2 sm:items-center lg:col-span-4"
              data-active={active === CONNECTORS.length}
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-chip border border-line text-accent">
                <LandingIcon n="key" size="md" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-sans-semibold">{OWN_AI.name}</h3>
                <p className="text-sm text-ink-muted">{OWN_AI.body}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
