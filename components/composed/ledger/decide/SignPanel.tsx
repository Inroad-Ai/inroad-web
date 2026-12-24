"use client";

import { useState } from "react";

import { closePanel } from "@/lib/ledger/ui-store";

import { SidePanel } from "../overlays/SidePanel";
import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";

import { SignEnd } from "./SignEnd";
import { useSettings } from "./use-settings";

const FORM = "sign-form";

/** Name, one line about the person, and the words before the name. The end of a message shows live. */
export function SignPanel() {
  const { info } = usePipeline();
  const { settings, save } = useSettings();
  const [sign, setSign] = useState({
    name: settings.name,
    line: settings.line,
    signOff: settings.signOff,
  });
  const fields = [
    { key: "name", label: "Your name" },
    { key: "line", label: "One line about you" },
    { key: "signOff", label: "Last words before your name" },
  ] as const;
  return (
    <SidePanel
      title="Your name and last lines"
      footer={
        <>
          <Button look="primary" type="submit" form={FORM} disabled={!sign.name.trim()}>
            Save
          </Button>
          <Button look="quiet" onClick={closePanel}>
            Cancel
          </Button>
        </>
      }
    >
      <form
        id={FORM}
        className="sgf"
        onSubmit={(event) => {
          event.preventDefault();
          const name = sign.name.trim();
          if (!name) return;
          closePanel();
          save({ name, line: sign.line.trim(), signOff: sign.signOff.trim() }, "Saved");
        }}
      >
        {fields.map(({ key, label }) => (
          <label key={key}>
            {label}
            <input
              className="in"
              type="text"
              autoComplete="off"
              value={sign[key]}
              onChange={(event) => setSign({ ...sign, [key]: event.target.value })}
            />
          </label>
        ))}
      </form>
      <h3>It looks like this</h3>
      <SignEnd thing={info.draftWord} sign={sign} />
    </SidePanel>
  );
}
