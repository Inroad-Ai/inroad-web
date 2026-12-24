import { Icon } from "./Icon";

/** The small "i" that explains a word. The text shows on hover and on focus. */
export function Info({ text }: { text: string }) {
  return (
    <button type="button" className="nfo" data-tip={text} aria-label={`What is this. ${text}`}>
      <Icon name="info" size={14} />
    </button>
  );
}
