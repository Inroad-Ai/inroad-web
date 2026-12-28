import { describe, expect, it } from "vitest";

import type {
  MeetGoalPeople,
  MeetPeopleRun,
  MeetPerson,
  MeetPreviewPerson,
} from "@/lib/api-client/meet-people";

import {
  NO_FILTERS,
  NOBODY_FOUND,
  NO_NEW_PEOPLE,
  activeFilters,
  agoText,
  cleanQuote,
  conversationOf,
  facetsOf,
  inTouchPeople,
  isBigChange,
  nextUp,
  optionLine,
  refineIntent,
  filterPeople,
  fitBand,
  peopleStats,
  sortPeople,
  sourceOf,
  startErrorMessage,
  uniquePeople,
  allGoalPeople,
  detailIntent,
  fewTitle,
  fitPointsLabel,
  fitRows,
  fitSource,
  fitSummary,
  arrivingPeople,
  foundSoFar,
  groupTitle,
  intentFrom,
  livePeople,
  settledPeople,
  needsAccounts,
  newestRun,
  noNewPeople,
  placeIntent,
  previewPeople,
  progressSteps,
  shownNotes,
  topPeople,
  viewOf,
  foundByRun,
  wayIn,
  widenIntent,
} from "./meet-people-view";

function person(name: string, extra: Partial<MeetPerson> = {}): MeetPerson {
  return {
    id: name.toLowerCase().replace(/\s/g, "-"),
    name,
    title: "Product Manager",
    org: "Payfast",
    stage: "found",
    is_new: false,
    has_draft: false,
    conversation: "none",
    links: {},
    found_by: ["event"],
    sources: [
      {
        kind: "event",
        url: "https://lu.ma/x",
        quote: `${name} is a Product Manager.`,
        seen_at: "2026-12-16T09:00:00Z",
      },
    ],
    ...extra,
  };
}

const FIVE = ["Ayesha Khan", "Bilal Ahmed", "Sara Malik", "Usman Tariq", "Hina Raza"].map((n) =>
  person(n),
);

function run(extra: Partial<MeetPeopleRun> = {}): MeetPeopleRun {
  return {
    run_id: "r1",
    status: "completed",
    step: "save",
    people: FIVE,
    notes: [],
    needs_detail: false,
    no_new_people: false,
    widen_prompts: [],
    ...extra,
  };
}

/** Someone a running search has only named so far. */
const named = (name: string, extra: Partial<MeetPreviewPerson> = {}): MeetPreviewPerson => ({
  name,
  source_url: "https://x.io",
  open_to_talk: false,
  checked: false,
  ...extra,
});

describe("livePeople", () => {
  const early = person("Sara Ali", { fit: null });

  it("keeps the order given and shows a saved name once, with its page", () => {
    const shown = livePeople(
      run({
        status: "running",
        people: [early],
        preview: [named("New Person", { fit: 90 }), named("SARA ALI", { fit: 60 })],
      }),
    );
    expect(shown.map((p) => [p.name, p.id, p.fit, p.checked])).toEqual([
      ["New Person", null, 90, false],
      ["SARA ALI", early.id, 60, false],
    ]);
  });

  it("leaves only the people the full check kept once it is done", () => {
    const preview = [named("New Person", { fit: 88, checked: true })];
    const shown = livePeople(run({ status: "running", people: [early], preview }));
    expect(shown.map((p) => p.name)).toEqual(["New Person"]);
  });

  it("is empty when no search runs", () => {
    expect(livePeople(null)).toEqual([]);
    expect(livePeople(run())).toEqual([]);
  });
});

describe("newestRun", () => {
  const read = run({ status: "running", people: [] });
  const done = run({ status: "completed" });

  it("keeps the stream's last word until a newer read comes in", () => {
    expect(newestRun(read, { run: done, over: read })).toBe(done);
  });

  it("gives way to a read that came in later", () => {
    const later = run({ status: "running" });
    expect(newestRun(later, { run: done, over: read })).toBe(later);
    expect(newestRun(read, null)).toBe(read);
    expect(newestRun(null, null)).toBeNull();
  });
});

describe("settledPeople", () => {
  const early = person("Sara Ali", { fit: null });
  const old = person("Omar Shah", { fit: null });

  it("leaves people still being checked to the live list, and keeps earlier ones", () => {
    const running = run({ status: "running", people: [early] });
    expect(settledPeople(running, [early, old])).toEqual([old]);
  });

  it("adds a finished search's people before the list is read again", () => {
    expect(settledPeople(run({ people: [early] }), [old])).toEqual([old, early]);
    expect(settledPeople(null, [old])).toEqual([old]);
  });
});

describe("a stopped search", () => {
  it("says it was stopped, not that too few were found", () => {
    expect(viewOf(run({ stop: "discard", people: [] }))).toBe("stopped");
    expect(viewOf(run({ stop: "keep" }))).toBe("stopped");
    expect(viewOf(run({ stop: "keep", status: "running" }))).toBe("running");
  });

  it("lists what the search has so far, saved or only named, once each", () => {
    const [first] = FIVE;
    const found = foundByRun(
      run({
        status: "running",
        people: [first],
        preview: [
          named(first.name.toUpperCase()),
          named("New Person", { title: "Engineer", org: "Acme" }),
        ],
      }),
    );

    expect(found.map((p) => p.name)).toEqual([first.name, "New Person"]);
    expect(found[1].line).toBe("Engineer at Acme");
  });
});

describe("viewOf", () => {
  it("is none before any search", () => {
    expect(viewOf(null)).toBe("none");
  });

  it("is running while pending or running", () => {
    expect(viewOf(run({ status: "pending" }))).toBe("running");
    expect(viewOf(run({ status: "running", step: "wait" }))).toBe("running");
  });

  it("is failed with the run's message kept", () => {
    expect(viewOf(run({ status: "failed", error: "The people search failed." }))).toBe("failed");
  });

  it("asks for detail when the goal was too vague", () => {
    expect(viewOf(run({ needs_detail: true, people: [] }))).toBe("needs_detail");
  });

  it("is too few under three people, ready from three", () => {
    expect(viewOf(run({ people: FIVE.slice(0, 2) }))).toBe("too_few");
    expect(viewOf(run({ people: FIVE.slice(0, 3) }))).toBe("ready");
  });
});

describe("the accounts note", () => {
  const note = "Connect Hunter or Apollo on the Integrations page to find work emails";

  it("is found and kept out of the other notes", () => {
    const r = run({ notes: [note, "Some places were skipped."] });
    expect(needsAccounts(r)).toBe(true);
    expect(shownNotes(r)).toEqual(["Some places were skipped."]);
    expect(needsAccounts(run())).toBe(false);
  });

  it("drops the count note, which the status strip already says", () => {
    const r = run({ notes: ["We found 2 people. Try a wider place or more roles to find more."] });
    expect(shownNotes(r)).toEqual([]);
  });
});

describe("progressSteps", () => {
  it("follows the API's step and marks the current one running", () => {
    const steps = progressSteps(run({ status: "running", step: "team_pages" }));
    expect(steps.map((s) => [s.label, s.state])).toEqual([
      ["Planning", "done"],
      ["Searching", "done"],
      ["Reading team pages", "running"],
    ]);
  });

  it("ends on Done when completed", () => {
    const steps = progressSteps(run());
    expect(steps).toHaveLength(6);
    expect(steps.every((s) => s.state === "done")).toBe(true);
  });

  it("shows each of sourcing's stages with its detail under Searching", () => {
    const progress = [
      { stage: "plan", state: "done", label: "Planning the search", detail: "6 searches" },
      { stage: "pages", state: "started", label: "Reading pages", detail: null },
    ];
    const steps = progressSteps(run({ status: "running", step: "wait", progress }));
    expect(steps.map((s) => [s.label, s.detail, s.state])).toEqual([
      ["Planning", null, "done"],
      ["Searching", null, "running"],
      ["Planning the search", "6 searches", "done"],
      ["Reading pages", null, "running"],
    ]);
    const later = progressSteps(run({ status: "running", step: "score", progress }));
    expect(later.find((s) => s.label === "Reading pages")?.state).toBe("done");
    expect(later.at(-1)?.label).toBe("Checking fit");
  });
});

describe("a running search", () => {
  it("shows who it found so far, and nothing once it ends", () => {
    expect(foundSoFar(run({ status: "running", people: FIVE.slice(0, 2) }))).toHaveLength(2);
    expect(foundSoFar(run())).toEqual([]);
  });
});

describe("found so far after the page is opened again", () => {
  const early = person("Sara Ali", { fit: null });
  const running = run({ status: "running", people: [early] });

  it("keeps an unscored find that the people list already holds", () => {
    expect(arrivingPeople(running, [early])).toEqual([early]);
  });

  it("leaves out someone the list already has with a score", () => {
    expect(arrivingPeople(running, [person("Sara Ali", { fit: 80 })])).toEqual([]);
  });
});

describe("people named while the search runs", () => {
  const preview = [
    named("Ayesha Khan", { title: "Product Manager", org: "Payfast" }),
    named("Omar Siddiqui", { title: "Designer", org: "Tag" }),
  ];

  it("lists them until the search ends", () => {
    expect(previewPeople(run({ status: "running", preview }), [])).toHaveLength(2);
    expect(previewPeople(run({ status: "completed", preview }), [])).toEqual([]);
    expect(previewPeople(null, [])).toEqual([]);
  });

  it("leaves out anyone already in a list, whatever the letter case", () => {
    const shown = previewPeople(run({ status: "running", preview }), [person("AYESHA KHAN")]);
    expect(shown.map((p) => p.name)).toEqual(["Omar Siddiqui"]);
  });
});

describe("a search that found nobody new", () => {
  it("never says it found 0 people", () => {
    expect(fewTitle(run({ people: [] }))).toBe(NOBODY_FOUND);
    expect(fewTitle(run({ people: FIVE.slice(0, 2), no_new_people: true }))).toBe(NO_NEW_PEOPLE);
    expect(fewTitle(run({ people: FIVE.slice(0, 1) }))).toBe("We found 1 person.");
    expect(fewTitle(run({ people: FIVE.slice(0, 2) }), 5)).toBe("Your last search found 2 people.");
    expect(fewTitle(run({ people: FIVE.slice(0, 2) }), 2)).toBe("We found 2 people.");
    expect(noNewPeople(run({ no_new_people: true }))).toBe(true);
    expect(noNewPeople(run({ status: "running", no_new_people: true }))).toBe(false);
  });
});

describe("why a fit", () => {
  it("lists each check with its evidence and points, and the page it came from", () => {
    const p = person("Hina Raza", {
      fit: 90,
      fit_breakdown: [
        { criterion: "role", result: "match", evidence: "Head of Product", points: 50 },
        { criterion: "field", result: "partial", evidence: "payments", points: 12 },
        { criterion: "place", result: "unknown", evidence: "not stated", points: 3 },
      ],
      sources: [{ kind: "company_site", url: "https://www.sadapay.pk/team", quote: "Hina Raza" }],
    });
    expect(fitRows(p)).toEqual([
      { criterion: "Role", result: "match", evidence: "Head of Product", points: 50 },
      { criterion: "Field", result: "partial", evidence: "payments", points: 12 },
      { criterion: "Place", result: "unknown", evidence: "", points: 3 },
    ]);
    expect(fitSource(p)).toBe("sadapay.pk");
    expect(fitRows(person("A B"))).toEqual([]);
  });

  it("says in one sentence why the fit is what it is", () => {
    const strong = person("Strong One", {
      fit: 82,
      fit_breakdown: [
        { criterion: "role", result: "match", evidence: "", points: 50 },
        { criterion: "field", result: "match", evidence: "", points: 25 },
        { criterion: "place", result: "partial", evidence: "", points: 7 },
        { criterion: "subject", result: "unknown", evidence: "", points: 0 },
      ],
    });
    expect(fitSummary(strong)).toEqual({
      band: "strong",
      text: "Strong match: 2 of 4 signals match, 1 partly matches, 1 is not known yet.",
    });

    const thin = person("Thin One", {
      fit: 25,
      fit_breakdown: [
        { criterion: "role", result: "partial", evidence: "", points: 25 },
        { criterion: "field", result: "no", evidence: "", points: 0 },
        { criterion: "place", result: "no", evidence: "", points: 0 },
      ],
    });
    expect(fitSummary(thin)?.text).toBe(
      "Possible match: 0 of 3 signals fully match, 1 partly matches, 2 do not match.",
    );
  });

  it("takes the word from the score, not from how many signals match", () => {
    const checks: MeetPerson["fit_breakdown"] = [
      { criterion: "role", result: "match", evidence: "", points: 67 },
      { criterion: "field", result: "no", evidence: "", points: 0 },
    ];
    const at = (fit: number) => fitSummary(person("A B", { fit, fit_breakdown: checks }))?.band;
    expect([at(85), at(67), at(40)]).toEqual(["strong", "good", "possible"]);
  });

  it("has no summary without the checks or without a score", () => {
    expect(fitSummary(person("None Yet", { fit: 90 }))).toBeNull();
    const unscored = person("No Score", {
      fit: null,
      fit_breakdown: [{ criterion: "role", result: "match", evidence: "", points: 50 }],
    });
    expect(fitSummary(unscored)).toBeNull();
  });

  it("writes earned points with a plus, and none as 0", () => {
    expect([25, 0].map(fitPointsLabel)).toEqual(["+25 pts", "0 pts"]);
  });
});

describe("the goal's people", () => {
  const goalPeople: MeetGoalPeople = {
    in_progress: [person("Ayesha Khan", { stage: "contacted" })],
    current: { run_ids: ["r2"], people: [person("Bilal Ahmed")] },
    earlier: [
      {
        run_ids: ["r1"],
        intent: { who: "Fintech PMs", where: ["Karachi"] },
        started_at: "2026-12-16T09:00:00Z",
        people: [person("Sara Malik")],
      },
    ],
    total: 3,
  };

  it("finds anyone in any group", () => {
    expect(allGoalPeople(goalPeople).map((p) => p.name)).toEqual([
      "Ayesha Khan",
      "Bilal Ahmed",
      "Sara Malik",
    ]);
  });

  it("names an earlier search by its words and day", () => {
    expect(groupTitle(goalPeople.earlier![0])).toBe("Fintech PMs, Karachi · 16 Dec 2026");
    expect(groupTitle({ people: [] })).toBe("An earlier search");
  });
});

describe("topPeople and wayIn", () => {
  it("shows the best five", () => {
    expect(topPeople(run({ people: [...FIVE, person("Sixth One")] }))).toHaveLength(5);
  });

  it("prefers an email, then a profile, then says none", () => {
    expect(wayIn(person("A B", { email: "a@b.io", email_status: "verified" }))).toEqual({
      kind: "email",
      value: "a@b.io",
      status: "verified",
      provider: null,
    });
    expect(wayIn(person("A B", { links: { linkedin: "https://linkedin.com/in/ab" } }))).toEqual({
      kind: "profile",
      url: "https://linkedin.com/in/ab",
      label: "LinkedIn",
    });
    expect(wayIn(person("A B"))).toEqual({ kind: "none" });
  });

  it("names a website profile by its host", () => {
    const mentor = person("James Nicholls", {
      org: null,
      links: { website: "https://adplist.org/mentors/james-nicholls" },
    });
    expect(wayIn(mentor)).toEqual({
      kind: "profile",
      url: "https://adplist.org/mentors/james-nicholls",
      label: "Profile on adplist.org",
    });
  });
});

describe("changing the goal to search again", () => {
  const intent = intentFrom({ who: "Climate investors", where: ["Lahore"], extra: 1 });

  it("reads only the goal's known fields", () => {
    expect(intent).toEqual({ who: "Climate investors", why: "", where: ["Lahore"], leave_out: [] });
  });

  it("puts a place answer into where, once", () => {
    const wider = widenIntent(intent, "Any city in Pakistan?", "Karachi");
    expect(wider.where).toEqual(["Lahore", "Karachi"]);
    expect(widenIntent(wider, "Which city?", "karachi").where).toEqual(["Lahore", "Karachi"]);
  });

  it("adds anything else to who", () => {
    expect(widenIntent(intent, "Which stage?", "seed funds").who).toBe(
      "Climate investors (seed funds)",
    );
    expect(widenIntent(intent, "Which stage?", "  ")).toBe(intent);
  });

  it("replaces who when more detail is given", () => {
    expect(detailIntent(intent, "Founders").who).toBe("Founders");
    expect(detailIntent(intent, "x".repeat(300)).who).toHaveLength(200);
  });

  it("looks somewhere else when where is changed", () => {
    expect(placeIntent(intent, " Karachi ").where).toEqual(["Karachi"]);
    expect(placeIntent(intent, "  ")).toBe(intent);
  });
});

describe("fit bands", () => {
  it("puts words on a number", () => {
    expect([95, 80, 79, 65, 64, 10].map(fitBand)).toEqual([
      "strong",
      "strong",
      "good",
      "good",
      "possible",
      "possible",
    ]);
    expect(fitBand(null)).toBeNull();
  });
});

describe("finding people in the list", () => {
  const strong = person("Ada Strong", { fit: 90, email: "ada@x.io", is_new: true });
  const good = person("Bo Good", { fit: 70, title: "Maintainer", found_by: ["github"] });
  const weak = person("Cy Weak", { fit: 45, org: "Acme" });
  const turnedDown = person("Di Out", { fit: 88, outcome: "wrong_person" });
  const talking = person("Ed Talking", { fit: 75, stage: "replied" });
  const all = [weak, good, turnedDown, strong, talking];

  it("hides people turned down unless asked", () => {
    expect(filterPeople(all, NO_FILTERS).map((p) => p.name)).not.toContain("Di Out");
    expect(filterPeople(all, { ...NO_FILTERS, status: "not_relevant" })).toEqual([turnedDown]);
  });

  it("filters by fit, email, new and where they were found", () => {
    expect(filterPeople(all, { ...NO_FILTERS, fit: "strong" })).toEqual([strong]);
    expect(filterPeople(all, { ...NO_FILTERS, fit: "good" })).toEqual([good, strong, talking]);
    expect(filterPeople(all, { ...NO_FILTERS, withEmail: true })).toEqual([strong]);
    expect(filterPeople(all, { ...NO_FILTERS, onlyNew: true })).toEqual([strong]);
    expect(filterPeople(all, { ...NO_FILTERS, source: "github" })).toEqual([good]);
    expect(sourceOf(strong)).toBe("web");
  });

  it("splits people to contact from people in touch", () => {
    expect(filterPeople(all, { ...NO_FILTERS, status: "in_touch" })).toEqual([talking]);
    expect(filterPeople(all, { ...NO_FILTERS, status: "to_contact" }).map((p) => p.name)).toEqual([
      "Cy Weak",
      "Bo Good",
      "Ada Strong",
    ]);
  });

  it("searches every word across name, title, org and place", () => {
    expect(filterPeople(all, { ...NO_FILTERS, query: "maintainer bo" })).toEqual([good]);
    expect(filterPeople(all, { ...NO_FILTERS, query: "acme" })).toEqual([weak]);
    expect(filterPeople(all, { ...NO_FILTERS, query: "nobody" })).toEqual([]);
  });

  it("sorts by fit, then newest, then name", () => {
    expect(sortPeople(all, "fit").map((p) => p.name)).toEqual([
      "Ada Strong",
      "Di Out",
      "Ed Talking",
      "Bo Good",
      "Cy Weak",
    ]);
    expect(sortPeople(all, "newest")[0]).toBe(strong);
    expect(sortPeople(all, "name")[0]).toBe(strong);
  });

  it("counts the filters that are on", () => {
    expect(activeFilters(NO_FILTERS)).toBe(0);
    expect(activeFilters({ ...NO_FILTERS, query: " x ", withEmail: true, fit: "good" })).toBe(3);
  });

  it("counts people without those turned down", () => {
    expect(peopleStats(all)).toEqual({ total: 4, strong: 1, withEmail: 1, fresh: 1 });
  });

  it("lists each person once across searches", () => {
    const groups: MeetGoalPeople = {
      total: 3,
      current: { run_ids: ["r2"], started_at: null, people: [strong, good] },
      earlier: [{ run_ids: ["r1"], started_at: null, people: [good, weak] }],
      in_progress: [],
    };
    expect(uniquePeople(groups).map((p) => p.name)).toEqual(["Ada Strong", "Bo Good", "Cy Weak"]);
  });
});

describe("start errors and times", () => {
  it("turns the rate limit into hours or minutes", () => {
    const limit = "Too many attempts. Try again in 309 minutes.";
    expect(startErrorMessage(limit, 429)).toBe(
      "You have used today's searches. You can search again in about 6 hours.",
    );
    expect(startErrorMessage("Too many attempts. Try again in 12 minutes.", 429)).toContain(
      "12 minutes",
    );
    expect(startErrorMessage("Too many attempts. Try again in a minute.", 429)).toContain(
      "1 minute.",
    );
    expect(startErrorMessage("Search failed.", 500)).toBe("Search failed.");
  });

  it("says how long ago", () => {
    const now = Date.parse("2026-12-17T12:00:00Z");
    expect(agoText("2026-12-17T11:59:40Z", now)).toBe("just now");
    expect(agoText("2026-12-17T11:15:00Z", now)).toBe("45 minutes ago");
    expect(agoText("2026-12-17T09:00:00Z", now)).toBe("3 hours ago");
    expect(agoText("2026-12-14T12:00:00Z", now)).toBe("3 days ago");
    expect(agoText(null, now)).toBeNull();
  });
});

describe("cleanQuote", () => {
  it("drops headings, images and link targets", () => {
    const raw =
      "### #2.2 Martin Eriksson, Entrepreneur, Author, Speaker and Product Leader ![](https://cdn.example.com/a.webp) [Profile](https://example.com/p)";
    expect(cleanQuote(raw, "Martin Eriksson")).toBe(
      "#2.2 Martin Eriksson, Entrepreneur, Author, Speaker and Product Leader Profile",
    );
  });

  it("drops a page menu that is only links", () => {
    expect(cleanQuote("[Home](/) / [Explore](/explore) /", "Brennan Collins")).toBeNull();
  });

  it("cuts a long page text to the part around the name", () => {
    const filler = "word ".repeat(60);
    const quote = cleanQuote(
      `${filler}Ravi Barnwal is a Product Leader. ${filler}`,
      "Ravi Barnwal",
    );
    expect(quote).toContain("Ravi Barnwal is a Product Leader.");
    expect(quote!.length).toBeLessThan(260);
    expect(quote!.startsWith("...")).toBe(true);
  });

  it("keeps a short clean sentence as it is", () => {
    const text = "Apoorva Sharma is the Head of Product at Google.";
    expect(cleanQuote(text, "Apoorva Sharma")).toBe(text);
  });

  it("drops page tags, leaving nothing when only the name was inside them", () => {
    expect(cleanQuote("<h2>Anna Szostek</h2>", "Anna Szostek")).toBeNull();
    expect(cleanQuote("[ <h2>Dana Ritter</h2>", "Dana Ritter")).toBeNull();
  });

  it("starts at the person when other people's cards come first on the page", () => {
    expect(
      cleanQuote(
        "Daniel Käser Migros Online Mentor:inProfil ansehen \u2192 Edgar Kussberg Group Product Manager",
        "Edgar Kussberg",
      ),
    ).toBe("Edgar Kussberg Group Product Manager");
    expect(
      cleanQuote(
        "ansehen \u2192 Noam Ben-Haim Uber Mentor:inProfil ansehen \u2192 Tilke Judd Founding Product Manager",
        "Tilke Judd",
      ),
    ).toBe("Tilke Judd Founding Product Manager");
  });

  it("returns null for nothing", () => {
    expect(cleanQuote("", "A B")).toBeNull();
    expect(cleanQuote(null, "A B")).toBeNull();
  });
});

describe("filters made from the list", () => {
  const people = [
    person("Ana One", { fit: 90, place: "London", email: "a@x.com" }),
    person("Ben Two", { fit: 70, place: "london ", is_new: true }),
    person("Cy Three", { fit: 85, place: "Berlin", found_by: ["github"] }),
    person("Di Four", { fit: 88, place: null, outcome: "wrong_person" }),
  ];

  it("counts what is in the list, not the people turned down", () => {
    const facets = facetsOf(people);
    expect(facets.strong).toBe(2);
    expect(facets.withEmail).toBe(1);
    expect(facets.fresh).toBe(1);
    expect(facets.web).toBe(2);
    expect(facets.github).toBe(1);
    expect(facets.places).toEqual([
      { name: "London", count: 2 },
      { name: "Berlin", count: 1 },
    ]);
  });

  it("keeps the place filter to people in that place, however it is written", () => {
    const shown = filterPeople(people, { ...NO_FILTERS, place: "London" });
    expect(shown.map((p) => p.name)).toEqual(["Ana One", "Ben Two"]);
  });

  it("groups cities under their country", () => {
    const here = [
      person("A One", { place: "Berlin, Germany" }),
      person("B Two", { place: "Hamburg, Germany" }),
      person("C Three", { place: "Paris, France" }),
    ];
    expect(facetsOf(here).places).toEqual([
      { name: "Germany", count: 2 },
      { name: "France", count: 1 },
    ]);
    expect(filterPeople(here, { ...NO_FILTERS, place: "Germany" })).toHaveLength(2);
  });

  it("counts the place as an active filter", () => {
    expect(activeFilters({ ...NO_FILTERS, place: "Berlin" })).toBe(1);
  });
});

describe("changing the goal", () => {
  it("treats a new place or a small rewording as the same goal", () => {
    expect(isBigChange("Product leaders who mentor", "Product leaders who mentor")).toBe(false);
    expect(isBigChange("Product leaders who mentor", "Product leader mentors")).toBe(false);
    expect(isBigChange("Product managers at fintech startups", "Product managers at fintech")).toBe(
      false,
    );
  });

  it("treats a different kind of person as a different goal", () => {
    expect(isBigChange("Product leaders who mentor", "Open source maintainers")).toBe(true);
    expect(isBigChange("Product leaders who mentor", "Heads of design at banks")).toBe(true);
  });

  it("does not ask when a side is empty", () => {
    expect(isBigChange("", "Open source maintainers")).toBe(false);
  });

  it("words what an option would search and keeps the why", () => {
    const option = { who: "Product leaders", where: ["Berlin", "Paris"] };
    expect(optionLine(option)).toBe("Product leaders in Berlin, Paris");
    expect(optionLine({ who: "Product leaders", where: [] })).toBe("Product leaders");
    expect(
      refineIntent(
        { who: "Old", why: "Advice", where: ["London"], leave_out: ["Recruiters"] },
        option,
      ),
    ).toEqual({
      who: "Product leaders",
      why: "Advice",
      where: ["Berlin", "Paris"],
      leave_out: ["Recruiters"],
    });
  });
});

describe("what needs the person now", () => {
  const people = [
    person("Ana One", { fit: 90 }),
    person("Ben Two", { fit: 85, stage: "contacted" }),
    person("Cy Three", { fit: 80, outcome: "wrong_person" }),
    person("Di Four", { fit: 70 }),
    person("Ed Five", { fit: null }),
  ];

  it("lists the best fits nobody has written to or set aside", () => {
    expect(nextUp(people).map((p) => p.name)).toEqual(["Ana One", "Di Four"]);
    expect(nextUp(people, 1).map((p) => p.name)).toEqual(["Ana One"]);
  });

  it("lists who has been written to", () => {
    expect(inTouchPeople(people).map((p) => p.name)).toEqual(["Ben Two"]);
  });
});

describe("why you two, open to talk and where it is", () => {
  const person = (id: string, extra: Partial<MeetPerson> = {}): MeetPerson => ({
    id,
    name: id,
    stage: "new",
    is_new: false,
    has_draft: false,
    conversation: "none",
    ...extra,
  });

  it("takes where someone stands from the API, not from the stage", () => {
    expect(conversationOf(person("a", { stage: "replied", conversation: "met" }))).toBe("met");
  });

  it("orders by her weighted rank first, then fit", () => {
    const people = [
      person("low", { fit: 90, rank: 40 }),
      person("high", { fit: 60, rank: 80 }),
      person("none", { fit: 99 }),
    ];
    expect(sortPeople(people, "fit").map((p) => p.id)).toEqual(["high", "low", "none"]);
  });

  it("puts people with no reason last in Best reason first", () => {
    const ground = [
      {
        kind: "same_problem" as const,
        yours: "heat pumps",
        theirs: "heat pumps",
        text: "Both wrote about heat pumps",
      },
    ];
    const people = [
      person("none", { fit: 99, rank: 90 }),
      person("some", { fit: 50, rank: 40, common_ground: ground }),
    ];
    expect(sortPeople(people, "fit").map((p) => p.id)).toEqual(["some", "none"]);
  });

  it("filters and sorts by what someone said about being open to talk", () => {
    const open = { quote: "Write to me", source_url: "https://example.com" };
    const people = [person("quiet", { fit: 90 }), person("open", { fit: 70, open_to_talk: open })];
    expect(filterPeople(people, { ...NO_FILTERS, openToTalk: true }).map((p) => p.id)).toEqual([
      "open",
    ]);
    expect(sortPeople(people, "open").map((p) => p.id)).toEqual(["open", "quiet"]);
    expect(facetsOf(people).openToTalk).toBe(1);
  });
});
