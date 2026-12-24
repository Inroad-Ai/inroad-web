const TONES = 7;

/** Round initials for a person. The colour comes from the name, so it never changes. */
export function Face({ name, size = 22 }: { name: string; size?: number }) {
  const tone = [...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % TONES;
  const initials = name
    .split(" ")
    .map((word) => word[0])
    .slice(0, size < 26 ? 1 : 2)
    .join("");
  return (
    <span
      className={`av av-${tone}`}
      style={{ width: size, height: size, fontSize: size < 26 ? 12 : 14 }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}
