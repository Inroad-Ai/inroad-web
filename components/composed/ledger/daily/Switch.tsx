interface SwitchProps {
  on: boolean;
  label: string;
  onChange: (on: boolean) => void;
}

export function Switch({ on, label, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      className={`swi ${on ? "on" : ""}`}
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
    >
      <i />
    </button>
  );
}
