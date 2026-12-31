"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Modal } from "@/components/ui/Modal";

import { MeetFilterSelects, type FilterChoices } from "./MeetFilterSelects";

/** A phone's filters: one button that says how many are on, and a sheet to change them. */
export function MeetFilterSheet({ found, ...choices }: FilterChoices & { found: number }) {
  const [open, setOpen] = useState(false);
  const { filters, onChange } = choices;
  const on = [filters.place, filters.industry, filters.reason].filter(Boolean).length;
  return (
    <>
      <Button
        variant="quiet"
        className="border-solid"
        icon={<Ic n="filter" />}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        Filter
        {on ? (
          <span className="rounded-full bg-accent px-1.5 text-xs text-on-ink">
            {on}
            <span className="sr-only"> on</span>
          </span>
        ) : null}
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Filter and order">
        <div className="grid grid-cols-1 gap-4">
          <MeetFilterSelects {...choices} labelled />
          <div className="flex gap-2 pt-1">
            {on ? (
              <Button
                variant="quiet"
                className="border-solid"
                onClick={() => onChange({ ...filters, place: "", industry: "", reason: "" })}
              >
                Clear
              </Button>
            ) : null}
            <Button className="flex-1" onClick={() => setOpen(false)}>
              {found ? `Show ${found} ${found === 1 ? "person" : "people"}` : "Nobody matches"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
