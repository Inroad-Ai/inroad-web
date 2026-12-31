import { Avatar } from "./Avatar";
import { Ic } from "./kit";

export interface PickItem {
  id: string;
  name: string;
  /** What tells them apart from the others. */
  line?: string | null;
}

/** People to press, in one column on a phone and two or three on a wide screen. */
export function PickList({
  label,
  items,
  picked,
  onPick,
  full = false,
}: {
  label: string;
  items: PickItem[];
  picked: string[];
  onPick: (id: string) => void;
  /** No more can be picked, so only the picked ones can still be pressed. */
  full?: boolean;
}) {
  return (
    <ul aria-label={label} className="grid grid-cols-1 gap-2 sm:grid-cols-2 2xl:grid-cols-3">
      {items.map((item) => {
        const on = picked.includes(item.id);
        return (
          <li key={item.id} className="min-w-0">
            <button
              type="button"
              aria-pressed={on}
              disabled={full && !on}
              onClick={() => onPick(item.id)}
              className={`flex h-full min-h-14 w-full items-center gap-3 rounded-md border border-solid px-3 py-2 text-left text-sm transition-colors duration-fast disabled:opacity-50 ${
                on
                  ? "border-accent bg-accent-subtle"
                  : "border-line bg-surface enabled:hover:border-line-strong"
              }`}
            >
              <Avatar name={item.name} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-sans-semibold text-ink">{item.name}</span>
                {item.line ? (
                  <span className="line-clamp-2 text-xs text-ink-muted">{item.line}</span>
                ) : null}
              </span>
              {on ? (
                <span aria-hidden className="shrink-0 text-accent">
                  <Ic n="check" size="s" />
                </span>
              ) : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
