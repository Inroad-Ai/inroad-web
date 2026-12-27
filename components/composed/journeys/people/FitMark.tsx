import { Ic } from "@/components/ui/kit";
import { FIT_RESULT_LABEL, type FitResult } from "@/lib/data/meet-people-view";

export function FitMark({ result }: { result: FitResult }) {
  const mark =
    result === "match" ? (
      <Ic n="check" size="s" />
    ) : result === "no" ? (
      <Ic n="x" size="s" />
    ) : (
      <span aria-hidden="true" className="font-sans-semibold">
        {result === "partial" ? "½" : "?"}
      </span>
    );
  return (
    <span className="inline-flex w-4 shrink-0 justify-center text-ink">
      {mark}
      <span className="sr-only">{FIT_RESULT_LABEL[result]}</span>
    </span>
  );
}
