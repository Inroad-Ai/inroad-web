"use client";

import { downloadPdf } from "@/lib/ledger/own-files";
import { CARDS, PLANS, planUse } from "@/lib/ledger/settings-choices";
import type { PipelineKey } from "@/lib/ledger/types";
import { openPanel, showToast } from "@/lib/ledger/ui-store";
import { riverSteps } from "@/lib/ledger/work-river";

import { usePipeline } from "../shell/PipelineContext";
import { useFirstDay } from "../shell/use-first-day";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { Section } from "../ui/Section";

import { SettingMenu } from "./SettingMenu";
import { SettingRow } from "./SettingRow";
import { useSettings } from "./use-settings";

const NAMES: Record<PipelineKey, { read: string; first: string; second: string }> = {
  find: { read: "Companies read", first: "Finding companies", second: "Checking emails" },
  job: { read: "Job posts read", first: "Finding jobs", second: "Matching your resume" },
  meet: { read: "People read", first: "Finding people", second: "Checking what you share" },
  map: { read: "Pages read", first: "Counting the market", second: "Reading prices" },
};
const BILL_FILE = "inroad-bill-24-december.pdf";

export function SetPlan() {
  const { pipeline, info } = usePipeline();
  const { settings, save } = useSettings();
  const { fresh } = useFirstDay();
  const work = useWork();
  const plan = PLANS.find((entry) => entry.name === settings.plan) ?? PLANS[0];
  if (!plan) return null;
  const used = planUse(pipeline, fresh ? riverSteps(pipeline, work) : undefined);
  const names = NAMES[pipeline];
  const uses = [
    { name: names.read, count: used.read, of: plan.read },
    { name: "Messages written", count: used.written, of: plan.write },
  ];
  const went = [
    { name: names.first, share: 54 },
    { name: names.second, share: 27 },
    { name: `Writing ${info.draftWord}s`, share: 19 },
  ];
  const bill = () => {
    downloadPdf(BILL_FILE, "Your InRoad bill", [
      { kind: "title", text: "Your InRoad bill" },
      { kind: "small", text: "24 December. A sample, no money was taken" },
      { kind: "heading", text: "For" },
      { kind: "text", text: `${settings.name}, ${settings.line}` },
      { kind: "heading", text: "What you paid" },
      { kind: "text", text: "Starter, one month: $29" },
      { kind: "text", text: `Paid with: ${settings.card}` },
    ]);
    showToast(`Saved as ${BILL_FILE}`);
  };
  return (
    <>
      <section className="bxs stb">
        <h2 className="big2">Plan and bills</h2>
        <div className="pln">
          <div>
            <b>{plan.name}</b>
            <small>
              {plan.name === "Free"
                ? "Nothing to pay. Your lists stay"
                : `${plan.price}. Renews on ${fresh ? "4 February" : "24 January"}`}
            </small>
          </div>
          <Button small onClick={() => openPanel("plans")}>
            Compare plans
          </Button>
        </div>
        {uses.map((use) => (
          <div key={use.name} className="use">
            <span>{use.name}</span>
            <i>
              <em style={{ width: `${Math.min(100, (use.count / use.of) * 100)}%` }} />
            </i>
            <b>
              {use.count} of {use.of}
            </b>
          </div>
        ))}
        <SettingRow title="Card" about={settings.card || "No card yet"}>
          <SettingMenu
            id="card"
            label={settings.card ? "Change card" : "Add a card"}
            value={settings.card ? "Change card" : "Add a card"}
            options={CARDS}
            picked={settings.card}
            onPick={(card) => save({ card }, `You pay with: ${card}`)}
          />
        </SettingRow>
        {fresh ? (
          <SettingRow title="Bills" about="No bills yet" />
        ) : (
          <SettingRow title="Bills" about="Last one: 24 December, $29">
            <Button small icon="dl" onClick={bill}>
              Download the last bill
            </Button>
          </SettingRow>
        )}
      </section>
      {fresh ? null : (
        <Section title="Where it went this month">
          <div className="skb sm wl">
            {went.map((part, index) => (
              <div key={part.name}>
                <span>{part.name}</span>
                <i>
                  <em
                    className={index ? "lt" : ""}
                    style={{ width: `${(part.share / 54) * 100}%` }}
                  />
                </i>
                <b>{part.share}%</b>
              </div>
            ))}
          </div>
        </Section>
      )}
    </>
  );
}
