"use client";

import Image from "next/image";
import { useState } from "react";

import { Ic } from "@/components/ui/kit";
import { CONNECTORS, MODEL_PROVIDERS } from "@/lib/landing/landing-copy";

import { ConnectorHub } from "./ConnectorHub";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

export function Connectors() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  return (
    <section id="connectors" className="lp-section">
      <div className="lp-wrap">
        <SectionHeading
          eyebrow="Connectors"
          title="Works with the accounts"
          quiet="you already have."
        >
          Connect only what you want. Everything here can be disconnected at any time.
        </SectionHeading>

        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <Reveal className="lp-card mt-12 hidden md:block">
            <ConnectorHub active={active} onActiveChange={setActive} paused={paused} />
          </Reveal>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CONNECTORS.map((connector, index) => (
            <Reveal key={connector.name} delay={index * 0.07} className="h-full">
              <div
                className={`lp-card h-full p-5 transition duration-base ${
                  index === active ? "ring-2 ring-accent md:-translate-y-1" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-md bg-paper shadow-card">
                    <Image
                      src={connector.logo}
                      alt=""
                      width={24}
                      height={24}
                      className="h-6 w-6 object-contain"
                      unoptimized
                    />
                  </span>
                  <div>
                    <h3 className="text-base font-sans-semibold">{connector.name}</h3>
                    <p className="text-xs text-accent">{connector.how}</p>
                  </div>
                </div>
                <p className="mt-3 text-sm text-ink-muted">{connector.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="lp-card mt-4 flex flex-wrap items-center gap-3 p-5">
          <span className="grid h-11 w-11 place-items-center rounded-md bg-accent-subtle text-accent">
            <Ic n="key" />
          </span>
          <div className="min-w-0 flex-1 basis-64">
            <h3 className="text-base font-sans-semibold">Bring your own model key</h3>
            <p className="text-sm text-ink-muted">
              Run outreach drafts and the assistant roles on your own provider account.
            </p>
          </div>
          <ul className="flex flex-wrap gap-2">
            {MODEL_PROVIDERS.map((name) => (
              <li key={name} className="lp-pill">
                {name}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
