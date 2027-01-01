import { Chip } from "@/components/ui/Chip";
import type { Suggestion } from "@/lib/onboarding/suggest";

/** Ideas under a question, added only when tapped. On a phone they sit in one row that
 * scrolls sideways. They arrive after the screen, so they fade in rather than pop. */
export function SuggestionRow({
  items,
  disabled = false,
  onPick,
}: {
  items: readonly Suggestion[];
  disabled?: boolean;
  onPick: (text: string) => void;
}) {
  if (!items.length) return null;
  return (
    <div className="mt-2 flex items-center gap-2 motion-safe:animate-fade-in max-sm:-mx-4 max-sm:overflow-x-auto max-sm:px-4 sm:flex-wrap">
      <span className="text-xs text-ink-muted max-sm:hidden">Suggested</span>
      {items.map((item) => (
        <Chip
          key={item.text}
          dashed
          disabled={disabled}
          aria-pressed={undefined}
          aria-label={`Add ${item.text}`}
          className="min-h-9 shrink-0 gap-1.5 text-accent-hover"
          onClick={() => onPick(item.text)}
        >
          <span aria-hidden="true">+</span>
          <span className="whitespace-nowrap">{item.text}</span>
          {item.reason ? (
            <span className="whitespace-nowrap text-xs text-ink-muted">{item.reason}</span>
          ) : null}
        </Chip>
      ))}
    </div>
  );
}
