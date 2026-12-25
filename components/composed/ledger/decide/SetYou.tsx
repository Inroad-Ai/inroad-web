"use client";

import { CITY_NAMES } from "@/lib/ledger/rules-clock";
import { LANGUAGES, timeIn } from "@/lib/ledger/settings-choices";
import { openPanel } from "@/lib/ledger/ui-store";

import { useRunAction } from "../ask/use-run-action";
import { useNow } from "../setup/use-now";
import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Face } from "../ui/Face";
import { IconButton } from "../ui/IconButton";
import { Section } from "../ui/Section";

import { SettingMenu } from "./SettingMenu";
import { SettingRow } from "./SettingRow";
import { SignEnd } from "./SignEnd";
import { useSettings } from "./use-settings";

export function SetYou() {
  const { info } = usePipeline();
  const run = useRunAction();
  const { settings, save } = useSettings();
  const now = useNow(true, 1000);
  const cityTime = (city: string) => (now ? timeIn(city, new Date(now)) : city);
  const other = settings.language !== "English";
  return (
    <>
      <section className="bxs stb">
        <h2 className="big2">You</h2>
        <SettingRow title="Name" about="Signs your messages">
          <span className="f1">
            <Face name={settings.name || "You"} size={28} />
            <b>{settings.name || "No name yet"}</b>
            <IconButton icon="edit" label="Change your name" onClick={() => openPanel("sign")} />
          </span>
        </SettingRow>
        <SettingRow
          title="Language"
          about={
            other
              ? "Saved. This early version still shows English"
              : "Of the menus and of what we write"
          }
        >
          <SettingMenu
            id="language"
            label="Language"
            value={settings.language}
            options={LANGUAGES}
            onPick={(language) => save({ language }, `Language: ${language}`)}
          />
        </SettingRow>
        <SettingRow title="Your time" about="Used for sending and calls">
          <SettingMenu
            id="city"
            label="Your time"
            value={cityTime(settings.city)}
            options={[...new Set([settings.city, ...CITY_NAMES])].map(cityTime)}
            onPick={(time) => {
              const city = time.split(",")[0] ?? settings.city;
              save({ city }, `Your time is now the time in ${city}`);
            }}
          />
        </SettingRow>
        <SettingRow title="Size of the text" about="Makes everything larger">
          <div className="vws s" role="group" aria-label="Size of the text">
            {["Normal", "Large"].map((size) => {
              const large = size === "Large";
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={settings.bigText === large}
                  onClick={() => save({ bigText: large })}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </SettingRow>
        <SettingRow title="Show me around again" about="The short tour of the menu">
          <Button small onClick={() => run({ kind: "tour" })}>
            Start the tour
          </Button>
        </SettingRow>
      </section>
      <Section
        title="Where this shows"
        side={
          <Button small icon="edit" onClick={() => openPanel("sign")}>
            Change this
          </Button>
        }
      >
        <SignEnd thing={info.draftWord} sign={settings} />
      </Section>
    </>
  );
}
