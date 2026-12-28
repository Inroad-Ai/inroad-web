import type { InputHTMLAttributes, Ref } from "react";

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  /** For the "some of this page" state on a bulk-select header. */
  ref?: Ref<HTMLInputElement>;
};

/** A native checkbox in the accent colour. Always pass a label for screen readers. */
export function Checkbox({ className = "", ref, ...props }: CheckboxProps) {
  return (
    <input
      ref={ref}
      type="checkbox"
      className={`h-4 w-4 shrink-0 max-sm:h-5 max-sm:w-5 cursor-pointer rounded-sm border-line-strong accent-accent ${className}`}
      {...props}
    />
  );
}
