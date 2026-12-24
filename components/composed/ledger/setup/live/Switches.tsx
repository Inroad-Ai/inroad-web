import { Icon } from "../../ui/Icon";

interface SwitchesProps {
  names: string[];
  isOn: (index: number) => boolean;
  /** Show a plus on the ones that are off, because they can be put back. */
  several?: boolean;
  onPress: (index: number) => void;
}

/** Chips that change the results as soon as one is pressed. */
export function Switches({ names, isOn, several, onPress }: SwitchesProps) {
  return (
    <div className="cks">
      {names.map((name, index) => {
        const on = isOn(index);
        return (
          <button
            key={name}
            type="button"
            className={`ck ${on ? "on" : ""}`}
            aria-pressed={on}
            onClick={() => onPress(index)}
          >
            {on ? <Icon name="check" size={14} /> : several ? <Icon name="plus" size={14} /> : null}
            {name}
          </button>
        );
      })}
    </div>
  );
}
