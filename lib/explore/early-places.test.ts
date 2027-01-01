import { describe, expect, it } from "vitest";

import type { EarlyCompany } from "@/lib/data/explore-preview";

import { nextPlaces, NO_PLACES } from "./early-places";

const company = (key: string, checked = false): EarlyCompany => ({
  key,
  name: key,
  site: `https://${key}.example.com`,
  checked,
});
const sent = (keys: string, checked = false) => [...keys].map((key) => company(key, checked));
const shown = (places: { cards: EarlyCompany[] }) => places.cards.map((card) => card.key).join("");

describe("nextPlaces", () => {
  it("fills the open places first and leaves the cards there alone", () => {
    const first = nextPlaces(NO_PLACES, sent("ba"), 3);
    expect(shown(first)).toBe("ba");
    expect(shown(nextPlaces(first, sent("dcba"), 3))).toBe("bad");
  });

  it("changes one card at a time, each place in turn, and the others stay", () => {
    let places = nextPlaces(NO_PLACES, sent("cba"), 3);
    places = nextPlaces(places, sent("fed"), 3);
    expect(shown(places)).toBe("fba");
    places = nextPlaces(places, sent("ihg"), 3);
    expect(shown(places)).toBe("fia");
    places = nextPlaces(places, sent("lkj"), 3);
    expect(shown(places)).toBe("fil");
    expect(shown(nextPlaces(places, sent("onm"), 3))).toBe("oil");
  });

  it("never brings a card back when nothing new is found", () => {
    let places = nextPlaces(NO_PLACES, sent("ba"), 2);
    places = nextPlaces(places, sent("cba"), 2);
    expect(shown(places)).toBe("ca");
    expect(nextPlaces(places, sent("cba"), 2)).toBe(places);
  });

  it("shows the ones that belong as soon as they are known, in the order sent", () => {
    const places = nextPlaces(NO_PLACES, sent("cba"), 3);
    expect(shown(nextPlaces(places, [...sent("xy", true), ...sent("c")], 3))).toBe("xyc");
    expect(shown(nextPlaces(places, sent("xyzw", true), 3))).toBe("xyz");
  });

  it("is empty when none of them belonged", () => {
    expect(shown(nextPlaces(nextPlaces(NO_PLACES, sent("ba"), 3), [], 3))).toBe("");
  });
});
