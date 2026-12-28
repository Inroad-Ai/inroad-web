import { Ic } from "@/components/ui/kit";
import type { FounderCustomer } from "@/lib/api-client/client";
import { ANSWER_LABEL, checksSummary, type CheckAnswer } from "@/lib/founder/fit";

const BOX: Record<CheckAnswer, string> = {
  pass: "bg-success-subtle text-success",
  fail: "bg-muted-rose-subtle text-muted-rose",
  unknown: "bg-surface-raised text-ink-muted",
};

export function Mark({ answer }: { answer: CheckAnswer }) {
  return (
    <span
      aria-hidden
      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-chip text-xs font-sans-semibold ${BOX[answer]}`}
    >
      {answer === "unknown" ? "?" : <Ic n={answer === "pass" ? "check" : "x"} size="s" />}
    </span>
  );
}

/** One small box per check: pass, fail or not known. */
export function CheckMarks({ customer }: { customer: FounderCustomer }) {
  const checks = customer.checks ?? [];
  if (!checks.length) return null;
  return (
    <span
      role="img"
      aria-label={`${checksSummary(customer)}. ${checks
        .map((check) => `${check.label}: ${ANSWER_LABEL[check.result]}`)
        .join(". ")}`}
      title={checks.map((check) => `${check.label}: ${ANSWER_LABEL[check.result]}`).join("\n")}
      className="inline-flex gap-1"
    >
      {checks.map((check) => (
        <Mark key={check.id} answer={check.result} />
      ))}
    </span>
  );
}
