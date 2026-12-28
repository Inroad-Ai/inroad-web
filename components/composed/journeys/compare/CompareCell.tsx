import { Ic } from "@/components/ui/kit";
import type { CompareAnswer } from "@/lib/data/compare-people";

export function CompareCell({ answer }: { answer: CompareAnswer }) {
  return (
    <div className="flex items-start gap-2">
      <span aria-hidden="true" className="w-4 shrink-0 text-success">
        {answer.yes ? <Ic n="check" size="s" /> : null}
      </span>
      <div className="min-w-0 break-words">
        <p className={answer.yes ? "text-ink" : "text-ink-muted"}>{answer.text}</p>
        {answer.detail ? <p className="mt-0.5 text-xs text-ink-muted">{answer.detail}</p> : null}
      </div>
    </div>
  );
}
