import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { dropSend, heldSends, holdSend, UNDO_MS } from "./held-sends";

const send = (key: string, run = vi.fn().mockResolvedValue(undefined)) => ({
  run,
  held: holdSend({ key, waiting: "Sending", done: "Sent", run }),
});

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.runAllTimers();
  heldSends().forEach((s) => dropSend(s.key));
  vi.useRealTimers();
});

describe("holdSend", () => {
  it("sends only after the time to undo has passed", async () => {
    const { run } = send("a");

    await vi.advanceTimersByTimeAsync(UNDO_MS - 1);
    expect(run).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);

    expect(run).toHaveBeenCalledTimes(1);
    expect(heldSends()[0].status).toBe("sent");
  });

  it("sends nothing when undone", async () => {
    const { run } = send("b");

    dropSend("b");
    await vi.advanceTimersByTimeAsync(UNDO_MS);

    expect(run).not.toHaveBeenCalled();
    expect(heldSends()).toEqual([]);
  });

  it("sends once when pressed twice", async () => {
    const first = send("c");
    const second = send("c");

    await vi.advanceTimersByTimeAsync(UNDO_MS);

    expect([first.held, second.held]).toEqual([true, false]);
    expect(first.run).toHaveBeenCalledTimes(1);
    expect(second.run).not.toHaveBeenCalled();
  });

  it("keeps the reason when it is refused, and can be sent again", async () => {
    const refused = new Error("cap reached");
    send("d", vi.fn().mockRejectedValue(refused));

    await vi.advanceTimersByTimeAsync(UNDO_MS);

    expect(heldSends()[0]).toMatchObject({ status: "failed", error: refused });
    expect(send("d").held).toBe(true);
  });
});
