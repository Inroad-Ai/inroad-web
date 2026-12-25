"use client";

import { useRouter } from "next/navigation";

import { pageHref } from "@/lib/ledger/routes";
import {
  DATA_FILE,
  DELETE_DAY,
  downloadEverything,
  planDelete,
} from "@/lib/ledger/settings-account";
import { whoReads } from "@/lib/ledger/settings-choices";
import { openDialog, openPanel, showToast } from "@/lib/ledger/ui-store";

import { Switch } from "../daily/Switch";
import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Section } from "../ui/Section";

import { SettingRow } from "./SettingRow";
import { useSettings } from "./use-settings";

export function SetData() {
  const router = useRouter();
  const { pipeline, info } = usePipeline();
  const { settings, save } = useSettings();
  const kept = [
    [`Your ${info.unit} and notes`, "As long as you are here", whoReads(settings.people)],
    [`Your ${info.draftWord}s`, "One year", "You, and the person you wrote to"],
    ["Pages we read", "30 days", "You"],
    ["Your voice", "Not kept. Only the words", "You"],
  ];
  const download = () => {
    downloadEverything();
    showToast(`Saved as ${DATA_FILE}`);
  };
  return (
    <>
      <section className="bxs stb">
        <h2 className="big2">Your data</h2>
        <SettingRow title="Everything we keep about you" about="See it, change it, delete it">
          <Button small onClick={() => router.push(pageHref(pipeline, "knows"))}>
            Open what InRoad knows
          </Button>
        </SettingRow>
        <SettingRow
          title="Use my data to train AI"
          about={
            settings.trainAi
              ? "On. You said yes, and you can stop any time"
              : "Off. We never do it without your yes"
          }
        >
          <Switch
            on={settings.trainAi}
            label="Use my data to train AI"
            onChange={(trainAi) => save({ trainAi })}
          />
        </SettingRow>
        <SettingRow title="Download everything" about="Lists, messages and history in one file">
          <Button small icon="dl" onClick={download}>
            Download my data
          </Button>
        </SettingRow>
        <SettingRow
          title="People can ask to be left out"
          about="We remove them everywhere the same day"
        >
          <Button small onClick={() => openPanel("left")}>
            See the list
          </Button>
        </SettingRow>
        <SettingRow
          title="Delete my account"
          about={
            settings.deleteOn
              ? `Everything will be deleted on ${settings.deleteOn}`
              : `Removes all of it after 30 days, on ${DELETE_DAY}. Until then you can stop it`
          }
        >
          {settings.deleteOn ? (
            <Button
              small
              onClick={() => showToast("Stopped. Your account stays", planDelete(pipeline, false))}
            >
              Stop the delete
            </Button>
          ) : (
            <Button small className="dgr" onClick={() => openDialog("del")}>
              Delete my account
            </Button>
          )}
        </SettingRow>
      </section>
      <Section title="What we keep, and how long">
        <table className="t2 cmp">
          <thead className="sr">
            <tr>
              <th scope="col">What</th>
              <th scope="col">How long</th>
              <th scope="col">Who sees it</th>
            </tr>
          </thead>
          <tbody>
            {kept.map(([what, long, who]) => (
              <tr key={what}>
                <td>
                  <b>{what}</b>
                </td>
                <td>{long}</td>
                <td>{who}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>
    </>
  );
}
