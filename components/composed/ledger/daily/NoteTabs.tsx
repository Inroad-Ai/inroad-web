interface NoteTabsProps {
  onlyFresh: boolean;
  fresh: number;
  onPick: (onlyFresh: boolean) => void;
  className?: string;
}

/** All of them, or only the ones not read yet. */
export function NoteTabs({ onlyFresh, fresh, onPick, className = "" }: NoteTabsProps) {
  return (
    <span className={`vws ${className}`.trim()} role="group" aria-label="Which ones to show">
      {["All", "Not read"].map((name, index) => (
        <button
          key={name}
          type="button"
          aria-pressed={onlyFresh === (index === 1)}
          onClick={() => onPick(index === 1)}
        >
          {name}
          {index === 1 && fresh ? <em>{fresh}</em> : null}
        </button>
      ))}
    </span>
  );
}
