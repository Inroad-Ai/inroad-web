import type { ComponentProps } from "react";

import { TagInput } from "@/components/ui/TagInput";
import { splitList } from "@/lib/founder/product";

/** TagInput splits on a typed comma but keeps a pasted "CTO, Founder" as one entry. */
export function ListInput({ onChange, ...props }: ComponentProps<typeof TagInput>) {
  return <TagInput {...props} onChange={(next) => onChange(splitList(next))} />;
}
