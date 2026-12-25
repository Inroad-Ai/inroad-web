import { DATA } from "./data";
import { nobodyFound, personAt } from "./draft-plain";
import { reasonFor } from "./list-why";
import type { Item, PipelineData, PipelineKey } from "./types";

type Detail = PipelineData["detail"];

/** The one item of each pipeline that was read in full. */
const FULL: Record<PipelineKey, string> = {
  find: "Harbor Health",
  job: "Juniper Pay",
  meet: "Mei Tanaka",
  map: "Clearwell Clinics",
};

const WHY: Record<PipelineKey, (item: Item) => string> = {
  find: (item) => `${item.why}. That is when teams look for a way to see what their AI said.`,
  job: (item) => `${item.why}.`,
  meet: (item) =>
    `${item.why}. ${item.fit === "You can help" ? "You have something to offer first." : "That is an easy way to start."}`,
  map: (item) => `${item.why}.`,
};

const UNKNOWN = new Set(["We do not know yet", "Nobody found yet", "Not known", "Not public"]);

function facts(pipeline: PipelineKey, item: Item): Detail["facts"] {
  // What we do not know has no source.
  const fact = (label: string, value: string, source: string) => ({
    label,
    value,
    source: UNKNOWN.has(value) ? "" : source,
  });
  switch (pipeline) {
    case "find":
      return [
        fact("Size", item.sub, "Careers page"),
        fact("Tools", item.checks?.[2] ? "Zendesk or Intercom" : "We do not know yet", "Job post"),
        fact("Write to", nobodyFound(item) ? "Nobody found yet" : (item.person ?? ""), "Team page"),
      ];
    case "job":
      return [
        fact("You show", `${(item.skills ?? "").replace("/", " of ")} things`, "Your resume"),
        fact("Still missing", item.missing ?? "Nothing", "Job post"),
        fact("Closes", item.closes ?? "Not known", "Job post"),
      ];
    case "meet":
      return [
        fact("Best way", item.way ?? "Email", "Their website"),
        fact("Open to talk", item.sure ?? "Not known", "Their posts"),
      ];
    case "map":
      return [
        fact("Part", item.sub, "Their website"),
        fact("Started", item.started ?? "Not known", "Company register"),
        fact(
          "Team",
          /\d/.test(item.people ?? "") ? `${item.people} people` : "Not known",
          "Careers page",
        ),
        fact("Money", item.change ?? "Not public", "Press release"),
        ...(personAt(item.name) ? [fact("Who answers", personAt(item.name), "Team page")] : []),
      ];
  }
}

const LAST: Record<string, string> = {
  Written: "The message is ready for you",
  Ready: "The note is ready for you",
  Sent: "You sent it",
  Answered: "They wrote back",
  "Call booked": "A call is booked",
  Interview: "An interview is booked",
  Offer: "They made an offer",
  Customer: "They said yes",
  Met: "You met",
};

/**
 * What the side panel says about an item. Only one item was read in full, the rest say less.
 * In a new account nothing happened before today.
 */
export function detailOf(pipeline: PipelineKey, item: Item, fresh = false): Detail {
  const last = LAST[item.stage ?? ""];
  const joined = { time: "Today", text: "Joined your list" };
  const today = last ? [{ time: "Today", text: last }, joined] : [joined];
  if (item.name === FULL[pipeline]) {
    const { detail } = DATA[pipeline];
    return fresh ? { ...detail, activity: today } : detail;
  }
  const reason = pipeline === "job" || pipeline === "map" ? reasonFor(pipeline, item, fresh) : null;
  return {
    line: item.role ? `${item.name}. ${item.why}` : item.sub,
    why: reason?.why ?? WHY[pipeline](item),
    facts: facts(pipeline, item),
    quotes: reason?.quotes ?? [],
    people: [],
    activity: fresh
      ? today
      : [
          ...(last ? [{ time: item.newest ?? "This week", text: last }] : []),
          { time: item.newest === "Today" ? "Today" : "24 Dec", text: "Joined your list" },
        ],
  };
}
