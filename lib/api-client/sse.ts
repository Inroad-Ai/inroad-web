/** Server-sent events in a text buffer: the data of each whole event, and what is
 * left of one that has not fully arrived. Comments (keep-alives) are dropped. */
export function takeEvents(buffer: string): { events: string[]; rest: string } {
  const frames = buffer.replace(/\r\n/g, "\n").split("\n\n");
  const rest = frames.pop() ?? "";
  const events = frames.flatMap((frame) => {
    const line = frame.split("\n").find((part) => part.startsWith("data: "));
    return line ? [line.slice(6)] : [];
  });
  return { events, rest };
}
