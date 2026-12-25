"use client";

import { useRef } from "react";

import { REPORT_DAYS, REPORT_TIMES, reportStores } from "@/lib/ledger/reports-store";
import type { ReportChoices } from "@/lib/ledger/reports-store";
import { closePopover, showToast, togglePopover } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Popover } from "../ui/Popover";

type Mail = ReportChoices["mail"];

/** Plans the report by email. */
export function ReportMail() {
  const { pipeline } = usePipeline();
  const { mail } = useStore(reportStores.of(pipeline));
  const anchor = useRef<HTMLButtonElement>(null);
  const save = (next: Mail, text: string) => {
    closePopover();
    showToast(
      text,
      reportStores.change(pipeline, (choices) => ({ ...choices, mail: next })),
    );
  };
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string, usual: string) => {
      const value = form.get(name);
      return typeof value === "string" && value.trim() ? value.trim() : usual;
    };
    const next = {
      on: true,
      day: read("day", mail.day),
      time: read("time", mail.time),
      to: read("to", mail.to),
    };
    save(next, `Saved: every ${next.day} at ${next.time}`);
  };
  return (
    <>
      <Button
        ref={anchor}
        icon={mail.on ? "check" : "mail"}
        aria-haspopup="dialog"
        onClick={() => togglePopover("report-mail")}
      >
        {mail.on ? `Every ${mail.day} at ${mail.time}` : "Email it to me on Fridays"}
      </Button>
      <Popover
        id="report-mail"
        anchor={anchor}
        align="end"
        className="wide"
        label="Report by email"
      >
        <form className="rpm" onSubmit={submit}>
          <label>
            Day
            <select name="day" className="in" defaultValue={mail.day}>
              {REPORT_DAYS.map((day) => (
                <option key={day}>{day}</option>
              ))}
            </select>
          </label>
          <label>
            Time
            <select name="time" className="in" defaultValue={mail.time}>
              {REPORT_TIMES.map((time) => (
                <option key={time}>{time}</option>
              ))}
            </select>
          </label>
          <label className="full">
            Send it to
            <input name="to" type="email" className="in" required defaultValue={mail.to} />
          </label>
          <p className="fn full">
            This is an early version. It saves your choice, but sends no email yet.
          </p>
          <div className="rw full">
            <Button small look="primary" type="submit">
              {mail.on ? "Save the change" : "Save this plan"}
            </Button>
            {mail.on ? (
              <Button
                small
                onClick={() => save({ ...mail, on: false }, "Stopped. You find the report here")}
              >
                Stop these emails
              </Button>
            ) : null}
          </div>
        </form>
      </Popover>
    </>
  );
}
