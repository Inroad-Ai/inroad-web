"use client";

import { changeWordsAndFacts, reasonFor } from "@/lib/ledger/facts-link";
import { knowsStores } from "@/lib/ledger/knows-store";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { changeWords } from "@/lib/ledger/words-store";
import type { Words } from "@/lib/ledger/words-store";

import { Switch } from "../daily/Switch";
import { usePipeline } from "../shell/PipelineContext";
import { useFirstDay } from "../shell/use-first-day";
import { AskMenu } from "../ui/AskMenu";
import { IconButton } from "../ui/IconButton";
import { Section } from "../ui/Section";

type SwitchKey = "short" | "theirWords" | "freeTime" | "warm" | "noFriday";

/** "On 27 Dec" becomes "You told us on 27 December". */
const toldOn = (from: string) =>
  `You told us ${from.charAt(0).toLowerCase()}${from.slice(1)}`
    .replace(/Dec$/, "December")
    .replace(/Jan$/, "January");

const ROWS: { key: SwitchKey; title: string; why: string }[] = [
  {
    key: "short",
    title: "Short, four lines at most",
    why: "You cut most drafts, so we made this a rule",
  },
  {
    key: "theirWords",
    title: "Start with their own words",
    why: "People answer more when they see it is about them",
  },
  { key: "freeTime", title: "Say when I am free", why: "Taken from your calendar" },
  { key: "warm", title: "Add a warm first line", why: "For people you met before" },
  { key: "noFriday", title: "Never write on Friday", why: "Few people answer on a Friday" },
];

const FIRST_WHY: Partial<Record<SwitchKey, string>> = {
  short: "Short messages are read to the end",
  freeTime: "We take it from your calendar once it is connected",
};

export function WordSwitches({ words, thing }: { words: Words; thing: string }) {
  const { pipeline } = usePipeline();
  const { fresh } = useFirstDay();
  const friday = reasonFor(useStore(knowsStores.of(pipeline)), "noFriday");
  const flip = (key: SwitchKey, title: string, on: boolean) =>
    changeWordsAndFacts(pipeline, { [key]: on }, `${title}: ${on ? "on" : "off"}`);
  const drop = (rule: string) =>
    showToast(
      `Removed: ${rule}`,
      changeWords(
        pipeline,
        { own: words.own.filter((entry) => entry !== rule) },
        `Removed: ${rule}`,
      ),
    );
  return (
    <Section
      title={`Your rules for every ${thing}`}
      side={<AskMenu id="words" label="Ask" about="How we write" />}
    >
      <ul className="tgl">
        {ROWS.map((row) => (
          <li key={row.key}>
            <div>
              <b>{row.title}</b>
              <small>
                {row.key === "noFriday" && friday
                  ? toldOn(friday.from)
                  : (fresh && FIRST_WHY[row.key]) || row.why}
              </small>
            </div>
            <Switch
              on={words[row.key]}
              label={row.title}
              onChange={(on) => flip(row.key, row.title, on)}
            />
          </li>
        ))}
        {words.own.map((rule) => (
          <li key={rule}>
            <div>
              <b>{rule}</b>
              <small>Your own words</small>
            </div>
            <IconButton icon="trash" label={`Remove: ${rule}`} onClick={() => drop(rule)} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
