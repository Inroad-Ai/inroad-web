"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import {
  emptyCustomerType,
  MAX_CUSTOMER_TYPES,
  type CustomerTypeForm,
  type FormErrors,
} from "@/lib/founder/product";

import { ListInput } from "./ListInput";

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The kinds of customer as chips. A chip opens its small panel; the site's own
 * suggestions wait as dashed chips until one is added. */
export function CustomerTypeChips({
  types,
  suggestions,
  errors,
  onChange,
}: {
  types: CustomerTypeForm[];
  suggestions: CustomerTypeForm[];
  errors: FormErrors;
  onChange: (next: CustomerTypeForm[]) => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const chosen = types.find((type) => type.key === open) ?? null;
  const offered = suggestions.filter((one) => !types.some((type) => same(type.name, one.name)));
  const full = types.length >= MAX_CUSTOMER_TYPES;

  const change = (key: string, patch: Partial<CustomerTypeForm>) =>
    onChange(types.map((type) => (type.key === key ? { ...type, ...patch } : type)));
  const add = (type: CustomerTypeForm) => {
    onChange([...types, type]);
    setOpen(type.key);
  };
  const error = (key: string, field: string) => errors[`type.${key}.${field}`];

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {types.map((type) => (
          <Chip
            key={type.key}
            selected={open === type.key}
            onClick={() => setOpen(open === type.key ? null : type.key)}
          >
            <span className="truncate">{type.name.trim() || "Unnamed"}</span>
          </Chip>
        ))}
        {!full ? (
          <Chip dashed onClick={() => add(emptyCustomerType())}>
            + Add a type of customer
          </Chip>
        ) : null}
        {!full
          ? offered.map((one) => (
              <Chip key={one.key} dashed title={one.description} onClick={() => add(one)}>
                <span className="truncate">+ {one.name}</span>
              </Chip>
            ))
          : null}
      </div>
      {chosen ? (
        <div
          className="mt-4 grid gap-4 rounded-md border border-line p-4"
          onKeyDown={(event) => {
            if (event.key !== "Escape") return;
            event.stopPropagation();
            setOpen(null);
          }}
        >
          <Field label="Name" htmlFor={`type-${chosen.key}-name`} error={error(chosen.key, "name")}>
            <Input
              id={`type-${chosen.key}-name`}
              autoFocus
              value={chosen.name}
              placeholder="Coding bootcamps"
              onChange={(e) => change(chosen.key, { name: e.target.value })}
            />
          </Field>
          <Field label="Why they buy" htmlFor={`type-${chosen.key}-why`}>
            <Input
              id={`type-${chosen.key}-why`}
              value={chosen.description}
              placeholder="They teach programming to beginners."
              onChange={(e) => change(chosen.key, { description: e.target.value })}
            />
          </Field>
          <div role="group" aria-labelledby={`type-${chosen.key}-titles`}>
            <Field
              label="Job titles who buy (optional)"
              labelId={`type-${chosen.key}-titles`}
              error={error(chosen.key, "buyerTitles")}
              hint="Press Enter after each one."
            >
              <ListInput
                value={chosen.buyerTitles}
                onChange={(buyerTitles) => change(chosen.key, { buyerTitles })}
              />
            </Field>
          </div>
          <Field
            label="Signs they need it (optional)"
            htmlFor={`type-${chosen.key}-signs`}
            error={error(chosen.key, "signals")}
            hint="One per line."
          >
            <Textarea
              id={`type-${chosen.key}-signs`}
              value={chosen.signals}
              onChange={(e) => change(chosen.key, { signals: e.target.value })}
            />
          </Field>
          <div className="flex gap-2">
            <Button type="button" size="sm" onClick={() => setOpen(null)}>
              Done
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                onChange(types.filter((type) => type.key !== chosen.key));
                setOpen(null);
              }}
            >
              Remove
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
