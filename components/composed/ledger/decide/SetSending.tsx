"use client";

import { DAY_MOST, UNDO_TIMES } from "@/lib/ledger/settings-choices";
import { setRemind } from "@/lib/ledger/task-reminders";
import { openPanel } from "@/lib/ledger/ui-store";

import { Switch } from "../daily/Switch";
import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Section } from "../ui/Section";

import { SettingMenu } from "./SettingMenu";
import { SettingRow } from "./SettingRow";
import { StepLine } from "./StepLine";
import { useSettings } from "./use-settings";

export function SetSending() {
  const { pipeline, info } = usePipeline();
  const { settings, save } = useSettings();
  return (
    <>
      <section className="bxs stb">
        <h2 className="big2">Sending</h2>
        <SettingRow
          title="Ask me before anything is sent"
          about="Always on. This cannot be turned off"
        >
          <span className="f1 mu">
            <Icon name="shield" size={15} />
            Always on
          </span>
        </SettingRow>
        <SettingRow title="Undo time" about="You can stop a message this long after Send">
          <SettingMenu
            id="undo"
            label="Undo time"
            value={settings.undoTime}
            options={UNDO_TIMES}
            onPick={(undoTime) => save({ undoTime }, `Undo stays open for ${undoTime}`)}
          />
        </SettingRow>
        <SettingRow title="Most in one day" about="Protects your address from the spam folder">
          <SettingMenu
            id="most"
            label="Most in one day"
            value={`${settings.dayMost} messages`}
            options={DAY_MOST.map((most) => `${most} messages`)}
            onPick={(most) => save({ dayMost: Number.parseInt(most, 10) }, `At most ${most} a day`)}
          />
        </SettingRow>
        <SettingRow
          title="Remind people who do not answer"
          about="Once, after 9 days. We write it, you read it"
        >
          <Switch
            on={settings.remind}
            label="Remind people who do not answer"
            onChange={(remind) => setRemind(pipeline, remind)}
          />
        </SettingRow>
        <SettingRow title="End of each message" about="Your name and one line">
          <Button small onClick={() => openPanel("sign")}>
            Change
          </Button>
        </SettingRow>
      </section>
      <Section title="After you press send">
        <StepLine
          steps={[
            { when: "0 seconds", what: "You can still undo" },
            { when: settings.undoTime, what: `The ${info.draftWord} leaves your own address` },
            { when: "When they answer", what: "You hear it right away" },
            {
              when: "Day 9",
              what: settings.remind
                ? "One reminder, if you said yes"
                : "Nothing. Reminders are off",
            },
          ]}
        />
      </Section>
    </>
  );
}
