const TALL = [8, 16, 26, 14, 30, 22, 12, 28, 18, 34, 20, 10, 24, 30, 14, 22, 9];
const SMALL = [8, 16, 22, 14, 24, 18, 10, 20, 12];

/** Sound bars. They move while we listen and stand still for people who ask for less motion. */
export function Wave({ small, moving }: { small?: boolean; moving: boolean }) {
  return (
    <div className={`wv ${small ? "s" : ""} ${moving ? "mv" : ""}`} aria-hidden="true">
      {(small ? SMALL : TALL).map((height, index) => (
        <i key={index} style={{ height, animationDelay: `${(index * 90) % 700}ms` }} />
      ))}
    </div>
  );
}
