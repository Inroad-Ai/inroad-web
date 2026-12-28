import type { AttachedAskFile } from "@/hooks/useAskFiles";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import { Ic } from "@/components/ui/kit";

/** The files waiting beside a question, each being read, ready, or with why it was not read. */
export function AskFiles({
  files,
  tooMany,
  onRemove,
}: {
  files: AttachedAskFile[];
  tooMany: boolean;
  onRemove: (key: string) => void;
}) {
  if (!files.length && !tooMany) return null;
  return (
    <div className="mb-2">
      <ul className="flex flex-wrap gap-2" aria-label="Attached files">
        {files.map((f) => (
          <li
            key={f.key}
            className={`flex max-w-full items-center gap-1.5 rounded-sm py-1 pl-2.5 pr-1 text-xs ${
              f.state === "failed" ? "bg-error-subtle" : "bg-surface-raised"
            }`}
          >
            {f.state === "reading" ? (
              <Spinner label="Reading" />
            ) : (
              <Ic n={f.state === "ready" ? "check" : "x"} size="xs" />
            )}
            <span className="min-w-0">
              <span className="block truncate text-ink">{f.name}</span>
              <span
                role="status"
                className={`block ${f.state === "failed" ? "text-error" : "text-ink-muted"}`}
              >
                {f.state === "reading" ? "Reading it" : f.note || "Ready"}
              </span>
            </span>
            <button
              type="button"
              aria-label={`Remove ${f.name}`}
              className="grid h-6 w-6 shrink-0 place-items-center rounded-sm text-ink-muted hover:text-ink"
              onClick={() => onRemove(f.key)}
            >
              <Ic n="x" size="xs" />
            </button>
          </li>
        ))}
      </ul>
      {tooMany ? (
        <Notice size="xs" className="mt-1">
          A question takes up to 5 files. The others were left out.
        </Notice>
      ) : null}
    </div>
  );
}
