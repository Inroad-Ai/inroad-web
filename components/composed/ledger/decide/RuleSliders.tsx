"use client";

import type { CSSProperties } from "react";

import { LEVELS } from "@/lib/ledger/rules-preview";
import type { Rules } from "@/lib/ledger/rules-preview";
import { setDraft } from "@/lib/ledger/rules-store";

import { usePipeline } from "../shell/PipelineContext";
import { AskMenu } from "../ui/AskMenu";
import { Section } from "../ui/Section";

/** Paints the part of the track before the handle. */
const filled = (value: number): CSSProperties & { "--v": string } => ({
  "--v": `${(value - 1) * 25}%`,
});

export function RuleSliders({ rules }: { rules: Rules }) {
  const { pipeline, data } = usePipeline();
  const move = (index: number, value: number) =>
    setDraft(pipeline, { values: rules.values.map((old, at) => (at === index ? value : old)) });
  return (
    <Section
      title={data.rules.title}
      side={<AskMenu id="rules" label="Ask" about="How we choose" />}
    >
      <div className="sld">
        {data.rules.sliders.map((slider, index) => {
          const value = rules.values[index] ?? slider.value;
          const level = LEVELS[value - 1];
          return (
            <div key={slider.name}>
              <label htmlFor={`rule-${index}`}>{slider.name}</label>
              <input
                id={`rule-${index}`}
                type="range"
                min={1}
                max={5}
                value={value}
                aria-valuetext={level}
                style={filled(value)}
                onChange={(event) => move(index, Number(event.target.value))}
              />
              <small>{level}</small>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
