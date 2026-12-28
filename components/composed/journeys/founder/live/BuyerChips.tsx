"use client";

import { useState } from "react";

import { Chip, ChipRemove } from "@/components/ui/Chip";
import { Combobox } from "@/components/ui/Combobox";
import {
  emptyCustomerType,
  guessKind,
  MAX_CUSTOMER_TYPES,
  type CustomerTypeForm,
  type FormErrors,
} from "@/lib/founder/product";
import { KIND_LABEL } from "@/lib/founder/customers";

import { CustomerTypeEditor } from "./CustomerTypeEditor";

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Who buys it: one field with a list of ideas, and each chosen kind of buyer as a chip.
 * Tapping a chip opens a small editor for why they buy. */
export function BuyerChips({
  id,
  types,
  ideas,
  errors,
  onChange,
}: {
  id: string;
  types: CustomerTypeForm[];
  /** Offered in the list: the site's own suggestions first, then common ones. */
  ideas: { name: string; type?: CustomerTypeForm }[];
  errors: FormErrors;
  onChange: (next: CustomerTypeForm[]) => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const chosen = types.find((type) => type.key === open) ?? null;
  const offered = ideas.filter((idea) => !types.some((type) => same(type.name, idea.name)));
  const full = types.length >= MAX_CUSTOMER_TYPES;

  const add = (name: string) => {
    if (full || types.some((type) => same(type.name, name))) return;
    const idea = offered.find((one) => same(one.name, name));
    onChange([...types, idea?.type ?? { ...emptyCustomerType(), kind: guessKind(name), name }]);
  };
  const remove = (key: string) => {
    onChange(types.filter((type) => type.key !== key));
    if (open === key) setOpen(null);
  };

  return (
    <div className="grid grid-cols-1 gap-3">
      {!full ? (
        <Combobox
          id={id}
          value={typed}
          options={offered.map((idea) => idea.name)}
          placeholder={types.length ? "Add another" : "Pick an idea or type your own"}
          onChange={setTyped}
          onPick={add}
        />
      ) : null}
      {types.length ? (
        <ul className="flex flex-wrap items-center gap-2">
          {types.map((type) => {
            const name = type.name.trim() || "Unnamed";
            return (
              <li key={type.key} className="inline-flex max-w-full items-center gap-0.5">
                <Chip
                  selected={open === type.key}
                  aria-expanded={open === type.key}
                  onClick={() => setOpen(open === type.key ? null : type.key)}
                >
                  <span className="truncate">{name}</span>
                  {type.kind !== "company" ? (
                    <span className="ml-1.5 shrink-0 text-xs text-ink-muted">
                      {KIND_LABEL[type.kind]}
                    </span>
                  ) : null}
                </Chip>
                <ChipRemove label={`Remove ${name}`} onClick={() => remove(type.key)} />
              </li>
            );
          })}
        </ul>
      ) : null}
      {chosen ? (
        <CustomerTypeEditor
          type={chosen}
          errors={errors}
          onChange={(patch) =>
            onChange(types.map((type) => (type.key === chosen.key ? { ...type, ...patch } : type)))
          }
          onClose={() => setOpen(null)}
          onRemove={() => remove(chosen.key)}
        />
      ) : null}
    </div>
  );
}
