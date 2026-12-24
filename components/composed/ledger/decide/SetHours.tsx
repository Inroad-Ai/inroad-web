"use client";

import { LIMITS } from "@/lib/ledger/settings-choices";
import { daysText, hourLabel } from "@/lib/ledger/settings-store";
import type { PipelineKey } from "@/lib/ledger/types";

import { Switch } from "../daily/Switch";
import { usePipeline } from "../shell/PipelineContext";
import { Section } from "../ui/Section";

import { HourBar } from "./HourBar";
import { SettingMenu } from "./SettingMenu";
import { SettingRow } from "./SettingRow";
import { StepLine } from "./StepLine";
import { useSettings } from "./use-settings";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const LOOK: Record<PipelineKey, { find: string; open: string; write: string }> = {
  find: { find: "new companies", open: "We open new pages", write: "Emails are written" },
  job: { find: "new jobs", open: "We open the job boards", write: "Notes are written" },
  meet: { find: "new people", open: "We read new posts and talks", write: "Messages are written" },
  map: { find: "changes", open: "We read registers and prices", write: "Charts are updated" },
};

export function SetHours() {
  const { pipeline, info } = usePipeline();
  const { settings, save } = useSettings();
  const { lookAt, sendUntil, days } = settings;
  const words = LOOK[pipeline];
  const at = hourLabel(lookAt);
  const minute = (past: string) => `${at.slice(0, 2)}:${past}`;
  return (
    <>
      <section className="bxs stb">
        <h2 className="big2">When we work</h2>
        <div className="wkp">
          <div>
            <b aria-live="polite">
              {days.some(Boolean) ? `We look ${daysText(days)} at ${at}` : "We do not look at all"}
            </b>
            <small>Drag the blue part to change it</small>
          </div>
          <HourBar lookAt={lookAt} sendUntil={sendUntil} onChange={(hours) => save(hours)} />
          <div className="lgd">
            <span>
              <i className="lgw" />
              We look for {words.find}
            </span>
            <span>
              <i className="lgs" />
              Your messages can go out
            </span>
          </div>
          <div className="dys" role="group" aria-label="Days">
            {DAYS.map((day, index) => {
              const on = days[index] ?? false;
              return (
                <button
                  key={day}
                  type="button"
                  className={on ? "on" : ""}
                  aria-pressed={on}
                  onClick={() => save({ days: days.map((was, i) => (i === index ? !was : was)) })}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
        <SettingRow title="Look for up to" about="So you never get more than you can read">
          <SettingMenu
            id="limit"
            label="Look for up to"
            value={settings.dailyLimit}
            options={LIMITS[pipeline]}
            onPick={(dailyLimit) => save({ dailyLimit }, `Up to: ${dailyLimit}`)}
          />
        </SettingRow>
        <SettingRow
          title="Stop when I do nothing for a week"
          about="Your list stays. We go on when you are back"
        >
          <Switch
            on={settings.stopWhenIdle}
            label="Stop when I do nothing for a week"
            onChange={(stopWhenIdle) => save({ stopWhenIdle })}
          />
        </SettingRow>
        <SettingRow title="Look faster on Monday" about={`Twice, at ${at} and 14:00`}>
          <Switch
            on={settings.fastMonday}
            label="Look faster on Monday"
            onChange={(fastMonday) => save({ fastMonday })}
          />
        </SettingRow>
      </section>
      <Section title="A normal morning">
        <StepLine
          steps={[
            { when: at, what: words.open },
            { when: minute("06"), what: `We compare the ${info.unit} with your choices` },
            { when: minute("11"), what: words.write },
            { when: minute("15"), what: "You get one short summary" },
          ]}
        />
      </Section>
    </>
  );
}
