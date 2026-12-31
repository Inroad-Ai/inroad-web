"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { CUSTOMER_KINDS, type CustomerTypeForm, type FormErrors } from "@/lib/founder/product";

import { Choices } from "./Choices";
import { ListInput } from "./ListInput";

/** The small panel that edits one kind of customer: a name and why they buy. Job titles
 * and signs wait behind "More about this type". Esc or Done closes it. */
export function CustomerTypeEditor({
  type,
  errors,
  onChange,
  onClose,
  onRemove,
}: {
  type: CustomerTypeForm;
  errors: FormErrors;
  onChange: (patch: Partial<CustomerTypeForm>) => void;
  onClose: () => void;
  onRemove: () => void;
}) {
  const error = (field: string) => errors[`type.${type.key}.${field}`];
  const [more, setMore] = useState(Boolean(error("buyerTitles") || error("signals")));
  const kinds = CUSTOMER_KINDS.some((kind) => kind.id === type.kind)
    ? CUSTOMER_KINDS
    : [...CUSTOMER_KINDS, { id: type.kind, label: "A person" }];
  return (
    <div
      className="grid max-w-xl grid-cols-1 gap-4 rounded-md border border-line p-4"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        onClose();
      }}
    >
      <Field label="Name" htmlFor={`type-${type.key}-name`} error={error("name")}>
        <Input
          id={`type-${type.key}-name`}
          autoFocus
          value={type.name}
          placeholder="Coding bootcamps"
          onChange={(e) => onChange({ name: e.target.value })}
        />
      </Field>
      <div>
        <p className="text-sm font-sans-semibold text-ink">What are they?</p>
        <Choices
          label="What are they?"
          options={kinds}
          value={type.kind}
          onChange={(kind) => onChange({ kind })}
        />
      </div>
      <Field label="Why they buy" htmlFor={`type-${type.key}-why`}>
        <Input
          id={`type-${type.key}-why`}
          value={type.description}
          placeholder="They teach programming to beginners."
          onChange={(e) => onChange({ description: e.target.value })}
        />
      </Field>
      {more ? (
        <>
          <div role="group" aria-labelledby={`type-${type.key}-titles`}>
            <Field
              label="Who to contact (optional)"
              labelId={`type-${type.key}-titles`}
              error={error("buyerTitles")}
              hint="Job titles. Press Enter after each one."
            >
              <ListInput
                value={type.buyerTitles}
                onChange={(buyerTitles) => onChange({ buyerTitles })}
              />
            </Field>
          </div>
          <Field
            label="Signs they need it (optional)"
            htmlFor={`type-${type.key}-signs`}
            error={error("signals")}
            hint="One per line."
          >
            <Textarea
              id={`type-${type.key}-signs`}
              value={type.signals}
              onChange={(e) => onChange({ signals: e.target.value })}
            />
          </Field>
        </>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" onClick={onClose}>
          Done
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onRemove}>
          Remove
        </Button>
        {!more ? (
          <Button
            type="button"
            size="sm"
            variant="quiet"
            className="ml-auto"
            onClick={() => setMore(true)}
          >
            More about this type
          </Button>
        ) : null}
      </div>
    </div>
  );
}
