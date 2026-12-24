interface ChoiceRowProps {
  title: string;
  choices: string[];
  value: string;
  onPick: (value: string) => void;
}

/** One question with ready answers, one of them on. */
export function ChoiceRow({ title, choices, value, onPick }: ChoiceRowProps) {
  return (
    <>
      <h3>{title}</h3>
      <div className="cks" role="group" aria-label={title}>
        {choices.map((name) => (
          <button
            key={name}
            type="button"
            className={`ck ${name === value ? "on" : ""}`}
            aria-pressed={name === value}
            onClick={() => onPick(name)}
          >
            {name}
          </button>
        ))}
      </div>
    </>
  );
}
