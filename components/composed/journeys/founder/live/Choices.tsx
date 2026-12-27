import { SelectableCard } from "@/components/ui/SelectableCard";
import type { ProductKind } from "@/lib/founder/product";

export const PRODUCT_KINDS: { id: ProductKind; label: string }[] = [
  { id: "software", label: "Software" },
  { id: "physical", label: "Physical product" },
  { id: "service", label: "Service" },
];

/** A short row of one-pick answers, used by the founder's product steps. */
export function Choices<T extends string | boolean>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="mt-3 flex flex-wrap gap-2">
      {options.map((option) => (
        <SelectableCard
          key={String(option.id)}
          compact
          className="!w-auto"
          selected={option.id === value}
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </SelectableCard>
      ))}
    </div>
  );
}
