import { afterEach, describe, expect, it, vi } from "vitest";

import {
  addToText,
  cleanSuggestions,
  fallbackSuggestions,
  shownSuggestions,
  SUGGEST_DELAY_MS,
  suggestBody,
  suggestCaller,
  unused,
} from "./suggest";

const rows = [
  { key: "role" as const, value: "Backend Engineer" },
  { key: "company" as const, value: "Northwind Labs" },
];

describe("fallbackSuggestions", () => {
  it("builds about only from the profile", () => {
    expect(fallbackSuggestions("about")).toEqual([]);
    expect(fallbackSuggestions("about", { rows })).toEqual([
      { text: "Backend Engineer at Northwind Labs", reason: "from your profile" },
    ]);
  });

  it("offers the role held now as a title", () => {
    expect(fallbackSuggestions("job_titles", { rows })).toEqual([
      { text: "Backend Engineer", reason: "from your profile" },
    ]);
    expect(fallbackSuggestions("job_titles")).toEqual([]);
  });

  it("offers why only once who is written, and never more than four", () => {
    expect(fallbackSuggestions("why")).toEqual([]);
    expect(fallbackSuggestions("why", { who: "Founders" }).length).toBeLessThanOrEqual(4);
    expect(fallbackSuggestions("goal").length).toBe(4);
    expect(fallbackSuggestions("industry")).toEqual([]);
  });

  it("offers who starts only while who is empty", () => {
    expect(fallbackSuggestions("who").length).toBeGreaterThan(0);
    expect(fallbackSuggestions("who", { who: "Founders in fintech" })).toEqual([]);
  });
});

describe("addToText", () => {
  it("adds without replacing", () => {
    expect(addToText("", "A new job")).toBe("A new job");
    expect(addToText("I design apps", "A new job")).toBe("I design apps. A new job");
    expect(addToText("I design apps.", "A new job")).toBe("I design apps. A new job");
  });

  it("does not add the same thing twice", () => {
    expect(addToText("I want a new job", "a new job")).toBe("I want a new job");
  });
});

describe("unused", () => {
  it("hides suggestions already in the text or picked", () => {
    const items = [{ text: "Founders" }, { text: "Designers" }];
    expect(unused(items, "I want to meet founders")).toEqual([{ text: "Designers" }]);
    expect(unused(items, ["designers"])).toEqual([{ text: "Founders" }]);
  });
});

describe("suggestBody", () => {
  it("sends the field and the answers, trimmed and cut to the API limits", () => {
    expect(suggestBody("about", { about: "  I design apps " })).toEqual({
      field: "about",
      about: "I design apps",
      goal: "",
      who: "",
      product: "",
    });
    const long = suggestBody("who", { who: "x".repeat(300), about: "y".repeat(600) });
    expect(long?.who).toHaveLength(200);
    expect(long?.about).toHaveLength(500);
  });

  it("asks for a product line or its buyers only with words to go on", () => {
    expect(suggestBody("product", { about: " ", goal: "" })).toBeNull();
    expect(suggestBody("product", { goal: "First customers for my tutoring app" })?.field).toBe(
      "product",
    );
    expect(suggestBody("buyers", {})).toBeNull();
    expect(suggestBody("buyers", { product: "Edorax: online tutoring" })?.product).toBe(
      "Edorax: online tutoring",
    );
    expect(suggestBody("buyers", { about: "I run a tutoring platform" })?.field).toBe("buyers");
  });

  it("asks for reasons only once who is written", () => {
    expect(suggestBody("why", { who: "  " })).toBeNull();
    expect(suggestBody("why", { who: "Founders" })?.who).toBe("Founders");
  });
});

describe("cleanSuggestions", () => {
  it("trims, drops blanks and repeats, and keeps four", () => {
    expect(
      cleanSuggestions([
        { text: "  Product   designer ", reason: " Fits your role " },
        { text: "product designer" },
        { text: " " },
        { text: "UX designer", reason: null },
        { text: "UI designer", reason: "" },
        { text: "Design lead" },
        { text: "Researcher" },
      ]),
    ).toEqual([
      { text: "Product designer", reason: "Fits your role" },
      { text: "UX designer" },
      { text: "UI designer" },
      { text: "Design lead" },
    ]);
  });
});

describe("cleanSuggestions reasons", () => {
  it("keeps a short reason and leaves out one too long for its row", () => {
    const items = cleanSuggestions([
      { text: "Data Analyst", reason: "from your degree" },
      { text: "BI Analyst", reason: "Finished a statistics degree and wants a data analyst job" },
    ]);
    expect(items).toEqual([
      { text: "Data Analyst", reason: "from your degree" },
      { text: "BI Analyst" },
    ]);
  });
});

describe("shownSuggestions", () => {
  const fixed = [{ text: "A new job in my field" }, { text: "First customers for my product" }];

  it("shows the fixed ones before an answer, and when the answer is empty", () => {
    expect(shownSuggestions({ remote: null, fallback: fixed, taken: "" })).toEqual(fixed);
    expect(shownSuggestions({ remote: [], fallback: fixed, taken: "" })).toEqual(fixed);
  });

  it("shows the API's instead of the fixed ones, without what is typed", () => {
    const remote = [{ text: "Staff engineer" }, { text: "Engineering manager" }];
    expect(
      shownSuggestions({ remote, fallback: fixed, taken: "I want to be a staff engineer" }),
    ).toEqual([{ text: "Engineering manager" }]);
  });

  it("falls back when everything the API gave is already picked", () => {
    expect(
      shownSuggestions({
        remote: [{ text: "Designer" }],
        fallback: [{ text: "Product designer" }],
        taken: ["designer"],
      }),
    ).toEqual([{ text: "Product designer" }]);
  });

  it("puts the leading ones first, without repeats, and shows at most four", () => {
    const remote = ["Fintech", "Payments", "Insurance", "Banking", "Lending"].map((text) => ({
      text,
    }));
    expect(
      shownSuggestions({
        remote,
        fallback: [],
        taken: ["Banking"],
        first: [{ text: "fintech", reason: "from what you told us" }],
      }),
    ).toEqual([
      { text: "fintech", reason: "from what you told us" },
      { text: "Payments" },
      { text: "Insurance" },
      { text: "Lending" },
    ]);
  });
});

describe("suggestCaller", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const settle = async () => {
    await vi.runAllTimersAsync();
  };

  it("asks once typing pauses and keeps only the latest ask", async () => {
    vi.useFakeTimers();
    const shown: unknown[] = [];
    const caller = suggestCaller((items) => shown.push(items));
    const fetchItems = vi.fn(async () => [{ text: "Founders in fintech" }]);

    caller.ask(fetchItems, SUGGEST_DELAY_MS);
    await vi.advanceTimersByTimeAsync(SUGGEST_DELAY_MS - 100);
    caller.ask(fetchItems, SUGGEST_DELAY_MS);
    await vi.advanceTimersByTimeAsync(SUGGEST_DELAY_MS - 100);
    expect(fetchItems).not.toHaveBeenCalled();

    await settle();
    expect(fetchItems).toHaveBeenCalledTimes(1);
    expect(shown).toEqual([[{ text: "Founders in fintech" }]]);
  });

  it("aborts a running call when asked again and drops its answer", async () => {
    vi.useFakeTimers();
    const shown: unknown[] = [];
    const caller = suggestCaller((items) => shown.push(items));
    let firstSignal: AbortSignal | null = null;
    let release: (value: { text: string }[]) => void = () => undefined;
    caller.ask((signal) => {
      firstSignal = signal;
      return new Promise((resolve) => {
        release = resolve;
      });
    }, 0);
    await vi.advanceTimersByTimeAsync(0);

    caller.ask(async () => [{ text: "Second" }], 0);
    release([{ text: "First" }]);
    await settle();

    expect(firstSignal).not.toBeNull();
    expect((firstSignal as AbortSignal | null)?.aborted).toBe(true);
    expect(shown).toEqual([[{ text: "Second" }]]);
  });

  it("reads a failure or a 429 as no suggestions", async () => {
    vi.useFakeTimers();
    const shown: unknown[] = [];
    const caller = suggestCaller((items) => shown.push(items));
    caller.ask(async () => {
      throw new Error("Too many requests");
    }, 0);
    await settle();
    expect(shown).toEqual([[]]);
  });

  it("says whether stop cancelled anything", async () => {
    vi.useFakeTimers();
    const caller = suggestCaller(() => undefined);
    expect(caller.stop()).toBe(false);
    caller.ask(async () => [], SUGGEST_DELAY_MS);
    expect(caller.stop()).toBe(true);
    await settle();
    caller.ask(async () => [], 0);
    await settle();
    expect(caller.stop()).toBe(false);
  });
});
