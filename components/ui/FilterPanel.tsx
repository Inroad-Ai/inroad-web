"use client";

import type { ReactNode } from "react";

import { Button } from "./Button";
import type { ListFilter } from "./ListTools";
import { Select } from "./Select";
import { PanelFrame, SidePanel } from "./SidePanel";

/** The filters that do not fit in the bar: all of them on a phone, the ticks on a wide screen.
 * The list changes behind it at once, so the button only says what is left and closes. */
export function FilterPanel({
  filters,
  result,
  onClear,
  onClose,
  children,
}: {
  filters: ListFilter[];
  /** What stays, for the button: "Show 12 companies". */
  result: string;
  /** Given only while something narrows the list. */
  onClear?: () => void;
  onClose: () => void;
  children?: ReactNode;
}) {
  return (
    <SidePanel onClose={onClose} label="Filters">
      <PanelFrame
        title="Filters"
        onClose={onClose}
        footer={
          <>
            <Button className="max-sm:flex-1" onClick={onClose}>
              {result}
            </Button>
            {onClear ? (
              <Button variant="ghost" onClick={onClear}>
                Clear filters
              </Button>
            ) : null}
          </>
        }
      >
        <div className="grid gap-6">
          {filters.length ? (
            <div className={`grid gap-4 ${children ? "lg:hidden" : ""}`}>
              {filters.map((filter) => (
                <label key={filter.id} className="grid gap-1.5 text-sm text-ink">
                  <span className="font-sans-semibold">{filter.label}</span>
                  <Select
                    className="w-full"
                    value={filter.value}
                    disabled={filter.disabled}
                    onChange={(event) => filter.onChange(event.target.value)}
                  >
                    {filter.options.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                </label>
              ))}
            </div>
          ) : null}
          {children}
        </div>
      </PanelFrame>
    </SidePanel>
  );
}
