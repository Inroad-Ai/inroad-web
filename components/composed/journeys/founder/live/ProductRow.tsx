import type { KeyboardEvent, ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Provenance, type ProvenanceKind } from "@/components/ui/Provenance";
import { RequiredTag } from "@/components/ui/RequiredTag";
import { TextLink } from "@/components/ui/TextLink";
import { webLink } from "@/lib/founder/customers";

export interface RowSource {
  kind: ProvenanceKind;
  label?: string;
  /** The page the words came from, when the site said them. */
  url?: string | null;
  quote?: string | null;
}

/** One line of a product card. The value turns into its editor in place: Enter or Done
 * keeps the change, Esc puts it back. */
export function ProductRow({
  label,
  hint,
  required = false,
  value,
  source,
  error,
  editing,
  editor,
  action,
  emptyText = "Not added",
  onEdit,
  onDone,
  onCancel,
  onRemove,
}: {
  label: string;
  /** One line on why the row helps. */
  hint?: string;
  required?: boolean;
  /** Null when nothing is set yet. */
  value: ReactNode | null;
  source: RowSource;
  error?: string | null;
  editing: boolean;
  editor: ReactNode;
  action?: ReactNode;
  emptyText?: string;
  onEdit: () => void;
  onDone: () => void;
  onCancel: () => void;
  onRemove?: () => void;
}) {
  const link = webLink(source.url);
  const escape = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    onCancel();
  };
  return (
    <li className="px-5 py-4" data-invalid={error ? "" : undefined}>
      <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
        <div className="w-44 shrink-0">
          <span className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            {label}
            {required ? <RequiredTag /> : null}
          </span>
          {hint ? <p className="mt-1 text-xs text-ink-faint">{hint}</p> : null}
        </div>
        {editing ? (
          <div className="min-w-0 flex-1" onKeyDown={escape}>
            {editor}
          </div>
        ) : (
          <button
            type="button"
            className="min-w-0 flex-1 rounded-sm text-left text-sm text-ink"
            aria-label={`${value ? "Edit" : "Add"} ${label}`}
            onClick={onEdit}
          >
            {value ?? <span className="text-ink-faint">{emptyText}</span>}
          </button>
        )}
        {editing ? (
          <Button type="button" size="sm" onClick={onDone}>
            Done
          </Button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {value ? (
              <>
                <Provenance kind={source.kind} label={source.label} />
                {link ? (
                  <span title={source.quote ?? undefined}>
                    <TextLink href={link} external className="text-xs">
                      See the page
                    </TextLink>
                  </span>
                ) : null}
              </>
            ) : null}
            {action}
            <Button type="button" variant="ghost" size="xs" onClick={onEdit}>
              {value ? "Edit" : "Add"}
            </Button>
            {value && onRemove ? (
              <Button type="button" variant="ghost" size="xs" onClick={onRemove}>
                Remove
              </Button>
            ) : null}
          </div>
        )}
      </div>
      {error ? (
        <p className="mt-2 text-xs font-sans-semibold text-error" aria-live="polite">
          {error}
        </p>
      ) : null}
    </li>
  );
}
