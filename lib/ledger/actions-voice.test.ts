import { describe, expect, it } from "vitest";

import { readCommand } from "./actions-voice";
import { DATA } from "./data";
import type { PipelineKey } from "./types";
import { workStore } from "./work";

const say = (words: string, pipeline: PipelineKey = "find") =>
  readCommand(pipeline, workStore(pipeline).get(), words);

describe("spoken commands", () => {
  it.each([
    ["Open tasks", "tasks"],
    ["open my tasks please", "tasks"],
    ["Go to settings", "set"],
    ["Show me the deals", "board"],
    ["take me to how we write", "words"],
    ["reports", "reports"],
    ["Open website report.", "site"],
  ])("%s opens a page", (words, page) => {
    expect(say(words)).toMatchObject({ run: [{ kind: "page", page }], leaves: true });
  });

  it("only opens pages of this pipeline", () => {
    expect(say("open your brief", "map").run).toEqual([{ kind: "page", page: "brief" }]);
    expect(say("open your brief", "find").ask).toBe("open your brief");
  });

  it("opens one company, one message, or a search", () => {
    expect(say("show Willow Air").run).toEqual([{ kind: "item", name: "Willow Air" }]);
    expect(say("search for travel").run[0]?.kind).toMatch(/find|item/);
    expect(say("search for refunds").run).toEqual([{ kind: "find", word: "refunds" }]);
    expect(say("read the email to Willow Air").run[0]?.kind).toBe("message");
  });

  it("switches pipeline by name", () => {
    expect(say("switch to find a job").run).toEqual([{ kind: "switch", pipeline: "job" }]);
    expect(say("switch to the market").run).toEqual([{ kind: "switch", pipeline: "map" }]);
  });

  it("makes a task with its day", () => {
    expect(say("Remind me to call Nora on Friday")).toMatchObject({
      say: "Saved. “Call Nora” is on your tasks for Friday.",
      run: [{ kind: "tasks", tasks: [{ title: "Call Nora", due: "Friday" }] }],
    });
  });

  it("leaves things out and keeps the question that follows", () => {
    const heard = say(DATA.find.spoken[0] ?? "");
    expect(heard.run).toEqual([{ kind: "leaveOut", names: ["Pinegrove Schools"] }]);
    expect(heard.ask).toBe("who i should write to first");
    expect(say("leave out submarines").run).toEqual([]);
    expect(say("leave out submarines").say).toContain("changed nothing");
  });

  it("turns a promise into a task about that person", () => {
    const heard = say(DATA.meet.spoken[0] ?? "", "meet");
    expect(heard.run).toMatchObject([
      { kind: "tasks", tasks: [{ title: "Send my pipeline notes to Hana", due: "Tomorrow" }] },
    ]);
  });

  it("asks the chat about everything else", () => {
    expect(say("Which jobs close this week?", "job")).toEqual({
      say: "",
      run: [],
      ask: "Which jobs close this week?",
    });
    expect(say("why did Tomas not answer").ask).toBe("why did Tomas not answer");
  });

  it("closes, goes back and takes back", () => {
    expect(say("never mind").run).toEqual([{ kind: "close" }]);
    expect(say("go back").run).toEqual([{ kind: "back" }]);
    expect(say("undo that").run).toEqual([{ kind: "undo" }]);
    expect(say("mark all as read").run).toEqual([{ kind: "readAll" }]);
  });
});

describe("saying who you are", () => {
  it("saves it as the introduction, only where there is one", () => {
    const words = "I am Nadia, a data engineer from Karachi";
    const meet = readCommand("meet", workStore("meet").get(), words);
    expect(meet.run).toEqual([{ kind: "intro", said: words }]);
    expect(readCommand("find", workStore("find").get(), words).run).toEqual([]);
  });
});
