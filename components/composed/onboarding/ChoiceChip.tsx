import type { ButtonHTMLAttributes } from "react";

import { Chip } from "@/components/ui/Chip";
import { Ic } from "@/components/ui/kit";

/** A chip for a setup choice: 44px tall, with a tick when picked. */
export function ChoiceChip({
  selected,
  className = "",
  children,
  ...props
}: { selected: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <Chip
      selected={selected}
      className={`min-h-11 gap-1.5 px-4 font-sans-semibold ${className}`}
      {...props}
    >
      {selected ? (
        <span aria-hidden="true">
          <Ic n="check" size="xs" />
        </span>
      ) : null}
      {children}
    </Chip>
  );
}
