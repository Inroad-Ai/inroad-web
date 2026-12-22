"use client";

import { useState } from "react";

import { PlusIcon } from "@/components/ui/Icons";
import { FAQ } from "@/lib/landing/landing-copy";
import { SECTION_IDS } from "@/lib/landing/sections";

import { LandingSection } from "./LandingSection";

export function Faq() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <LandingSection id={SECTION_IDS.faq}>
      <h2 className="font-display text-section text-ink">Questions</h2>
      <div className="mt-8 max-w-3xl divide-y divide-line border-y border-line">
        {FAQ.map((item, i) => {
          const isOpen = open === i;
          const panelId = `faq-panel-${i}`;
          return (
            <div key={item.q}>
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center gap-4 py-4 text-left font-sans-semibold text-ink"
                >
                  {item.q}
                  <PlusIcon
                    className={`ml-auto h-4 w-4 shrink-0 transition-transform duration-base ease-standard ${
                      isOpen ? "rotate-45" : ""
                    }`}
                  />
                </button>
              </h3>
              {/* The grid row animates from 0fr to 1fr, so the answer opens without measuring it. */}
              <div
                id={panelId}
                role="region"
                className={`grid transition-[grid-template-rows] duration-base ease-standard ${
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="max-w-2xl pb-4 text-ink-muted">{item.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </LandingSection>
  );
}
