"use client";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import {
  emptyCustomerType,
  MAX_CUSTOMER_TYPES,
  type CustomerKind,
  type CustomerTypeForm,
  type FormErrors,
} from "@/lib/founder/product";
import { ListInput } from "./ListInput";

const KINDS: { value: CustomerKind; label: string }[] = [
  { value: "company", label: "Companies" },
  { value: "place", label: "Local places, such as clinics or shops" },
  { value: "community", label: "Communities and groups" },
  { value: "person", label: "People, such as creators" },
];

export function CustomerTypesEditor({
  types,
  errors,
  onChange,
}: {
  types: CustomerTypeForm[];
  errors: FormErrors;
  onChange: (next: CustomerTypeForm[]) => void;
}) {
  const change = (key: string, patch: Partial<CustomerTypeForm>) =>
    onChange(types.map((type) => (type.key === key ? { ...type, ...patch } : type)));

  return (
    <div>
      <ul className="space-y-4">
        {types.map((type, index) => {
          const id = (field: string) => `type-${type.key}-${field}`;
          const error = (field: string) => errors[`type.${type.key}.${field}`];
          return (
            <li key={type.key} className="rounded-md border border-line p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="font-sans-semibold text-ink">Customer type {index + 1}</h3>
                {types.length > 1 ? (
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={() => onChange(types.filter((each) => each.key !== type.key))}
                  >
                    Remove
                  </Button>
                ) : null}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name" htmlFor={id("name")} error={error("name")}>
                  <Input
                    id={id("name")}
                    value={type.name}
                    placeholder="Coding bootcamps"
                    onChange={(e) => change(type.key, { name: e.target.value })}
                  />
                </Field>
                <Field label="They are" htmlFor={id("kind")}>
                  <Select
                    id={id("kind")}
                    className="w-full"
                    value={type.kind}
                    onChange={(e) => change(type.key, { kind: e.target.value as CustomerKind })}
                  >
                    {KINDS.map((kind) => (
                      <option key={kind.value} value={kind.value}>
                        {kind.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Who they are" htmlFor={id("about")} error={error("description")}>
                  <Textarea
                    id={id("about")}
                    value={type.description}
                    placeholder="Schools that teach programming to beginners."
                    onChange={(e) => change(type.key, { description: e.target.value })}
                  />
                </Field>
                <Field
                  label="Signs that they need it now"
                  htmlFor={id("signals")}
                  error={error("signals")}
                  hint="One per line."
                >
                  <Textarea
                    id={id("signals")}
                    value={type.signals}
                    placeholder={"Runs a DevOps course\nHires teachers"}
                    onChange={(e) => change(type.key, { signals: e.target.value })}
                  />
                </Field>
              </div>
              <div className="mt-4" role="group" aria-labelledby={id("buyers")}>
                <Field
                  label="Who to write to (optional)"
                  labelId={id("buyers")}
                  error={error("buyerTitles")}
                  hint="Job titles. Press Enter after each one."
                >
                  <ListInput
                    value={type.buyerTitles}
                    placeholder="Head of Curriculum"
                    onChange={(buyerTitles) => change(type.key, { buyerTitles })}
                  />
                </Field>
              </div>
            </li>
          );
        })}
      </ul>
      {types.length < MAX_CUSTOMER_TYPES ? (
        <Button
          type="button"
          className="mt-3"
          size="sm"
          variant="quiet"
          onClick={() => onChange([...types, emptyCustomerType()])}
        >
          Add a customer type
        </Button>
      ) : null}
    </div>
  );
}
