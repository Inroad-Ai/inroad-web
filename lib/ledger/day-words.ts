const LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const ROW = 3;

/** "Monday to Thursday and Saturday", or "Monday, Wednesday and Friday". Three days in a row become one part. */
export function dayNames(days: boolean[]): string {
  const parts: string[] = [];
  let index = 0;
  while (index < LONG.length) {
    if (!days[index]) {
      index += 1;
      continue;
    }
    let end = index;
    while (end + 1 < LONG.length && days[end + 1]) end += 1;
    const row = LONG.slice(index, end + 1);
    parts.push(...(row.length >= ROW ? [`${row[0]} to ${row.at(-1)}`] : row));
    index = end + 1;
  }
  const last = parts.pop() ?? "";
  return parts.length ? `${parts.join(", ")} and ${last}` : last;
}

/** The same with "on" before it, but not before a row: "Monday to Thursday", "on Monday and Friday". */
export function onDays(days: boolean[]): string {
  const names = dayNames(days);
  return /^\w+ to /.test(names) ? names : `on ${names}`;
}
