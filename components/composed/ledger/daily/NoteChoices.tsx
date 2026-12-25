"use client";

import { lastWeek, noteChoices, noteKinds, setNoteChoice } from "@/lib/ledger/note-choices";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { Section } from "../ui/Section";

import { Switch } from "./Switch";

export function NoteChoices() {
  const { pipeline } = usePipeline();
  const choices = useStore(noteChoices.of(pipeline));
  const week = lastWeek(choices);
  return (
    <aside>
      <Section title="Tell me about">
        <ul className="tgl">
          {noteKinds(pipeline).map((entry) => (
            <li key={entry.kind}>
              <div>
                <b>{entry.title}</b>
                <small>{choices[entry.kind] ? entry.on : entry.off}</small>
              </div>
              <Switch
                on={choices[entry.kind]}
                label={entry.title}
                onChange={(on) =>
                  showToast(
                    `${entry.title}: ${on ? "on" : "off"}`,
                    setNoteChoice(pipeline, entry.kind, on),
                  )
                }
              />
            </li>
          ))}
        </ul>
      </Section>
      <Section title="With these settings, last week">
        <div className="kp2" aria-live="polite">
          <div>
            <b>{week.emails}</b>
            <small>{week.emails === 1 ? "email" : "emails"}</small>
          </div>
          <div>
            <b>{week.notices}</b>
            <small>notices here</small>
          </div>
        </div>
        <p className="fn">Change a switch to see the difference.</p>
      </Section>
    </aside>
  );
}
