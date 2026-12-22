import type { InputHTMLAttributes } from "react";

/** A native checkbox in the product's ink colour. Always pass a label for screen readers. */
export function Checkbox({
  className = "",
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  return (
    <input
      type="checkbox"
      className={`h-4 w-4 shrink-0 cursor-pointer rounded-sm border-line-strong accent-ink ${className}`}
      {...props}
    />
  );
}
