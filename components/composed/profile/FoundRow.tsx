import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";
import type { FoundSuggestion } from "@/lib/api-client/profile-found";
import { safeHref } from "@/lib/safe-href";

function Value({ item }: { item: FoundSuggestion }) {
  if (item.field === "photo_url") return <Avatar name={item.label} size="lg" src={item.value} />;
  const href = item.field?.endsWith("_url") ? safeHref(item.value) : null;
  if (href) {
    return (
      <TextLink href={href} external className="max-sm:inline-block max-sm:max-w-full max-sm:py-2">
        {item.value}
      </TextLink>
    );
  }
  return <span className="font-sans-semibold text-ink">{item.value}</span>;
}

/** One thing that was found, where it came from, and the two answers to it. */
export function FoundRow({
  item,
  busy,
  onAdd,
  onRefuse,
}: {
  item: FoundSuggestion;
  busy: boolean;
  onAdd: () => void;
  onRefuse: () => void;
}) {
  const source = safeHref(item.source_url);
  return (
    <li className="flex flex-col gap-3 py-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 break-words text-sm">
        <p className="text-xs text-ink-muted">{item.label}</p>
        <div className="mt-1">
          <Value item={item} />
        </div>
        {item.detail ? <p className="mt-1 text-ink-muted">{item.detail}</p> : null}
        {item.current ? (
          <p className="mt-1 text-xs text-ink-muted">Replaces: {item.current}</p>
        ) : null}
        <p className="mt-1 text-xs text-ink-faint">
          From{" "}
          {source ? (
            <TextLink href={source} external>
              {item.source_name}
            </TextLink>
          ) : (
            item.source_name
          )}
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button
          size="sm"
          variant="quiet"
          className="border-solid max-sm:h-11 max-sm:flex-1"
          disabled={busy}
          onClick={onAdd}
          aria-label={`Add ${item.label}: ${item.value}`}
        >
          Add
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="max-sm:h-11 max-sm:flex-1"
          disabled={busy}
          onClick={onRefuse}
          aria-label={`Not me: ${item.label} ${item.value}`}
        >
          Not me
        </Button>
      </div>
    </li>
  );
}
