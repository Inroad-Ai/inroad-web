/** Series colours in their fixed order. */
export const SERIES_FILLS = [
  "bg-chart-1",
  "bg-chart-2",
  "bg-chart-3",
  "bg-chart-4",
  "bg-chart-5",
  "bg-chart-6",
  "bg-chart-7",
  "bg-chart-8",
];

/** Which colour is which. One series needs no key: the title names it. */
export function SeriesKey({ names, figures }: { names: string[]; figures?: string[] }) {
  if (names.length < 2 && !figures) return null;
  return (
    <ul className={`mb-3 flex gap-x-4 gap-y-1.5 text-xs ${figures ? "flex-col" : "flex-wrap"}`}>
      {names.map((name, i) => (
        <li key={i} className="flex items-center gap-1.5 text-ink">
          <span aria-hidden className={`h-2.5 w-2.5 shrink-0 rounded-full ${SERIES_FILLS[i]}`} />
          <span className="min-w-0 break-words">{name}</span>
          {figures ? <span className="ml-auto pl-3 tabular-nums">{figures[i]}</span> : null}
        </li>
      ))}
    </ul>
  );
}
