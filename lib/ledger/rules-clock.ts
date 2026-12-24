/** "Today at 14:05". Only for use after a press, never while a page is drawn. */
export function clockNow(): string {
  const now = new Date();
  const two = (value: number) => String(value).padStart(2, "0");
  return `today at ${two(now.getHours())}:${two(now.getMinutes())}`;
}
