import { Ic } from "./kit";
import { Spinner } from "./Spinner";

export type LoaderStepState = "pending" | "running" | "done" | "failed";

const MARK = {
  done: { name: "check", label: "Done", look: "bg-accent text-on-ink motion-safe:animate-pop-in" },
  failed: { name: "x", label: "Did not finish", look: "border border-danger text-danger" },
} as const;

/** Where one step is: waiting, running, done or failed. The same mark on every screen. */
export function StepMark({ state }: { state: LoaderStepState }) {
  if (state === "running") {
    return (
      <span className="grid h-5 w-5 shrink-0 place-items-center">
        <Spinner />
      </span>
    );
  }
  if (state === "pending") {
    return (
      <span role="img" aria-label="Waiting" className="grid h-5 w-5 shrink-0 place-items-center">
        <span className="h-3.5 w-3.5 rounded-full border border-line-strong" />
      </span>
    );
  }
  const { name, label, look } = MARK[state];
  return (
    <span
      role="img"
      aria-label={label}
      className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${look}`}
    >
      <Ic n={name} size="xs" />
    </span>
  );
}
