import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  clearLandingPath,
  landingHomeHref,
  landingPathHref,
  parseLandingPath,
  readLandingText,
  rememberLandingPath,
  rememberLandingSearch,
} from "./landing-path";

describe("parseLandingPath", () => {
  it("accepts each of the four offered paths", () => {
    for (const id of ["job_seeker", "founder", "explore", "meet_people"]) {
      expect(parseLandingPath(id)).toBe(id);
    }
  });

  it("rejects the catch-all path, unknown text and non-strings", () => {
    expect(parseLandingPath("general")).toBeNull();
    expect(parseLandingPath("Founder")).toBeNull();
    expect(parseLandingPath("<script>")).toBeNull();
    expect(parseLandingPath("")).toBeNull();
    expect(parseLandingPath(undefined)).toBeNull();
    expect(parseLandingPath(["founder"])).toBeNull();
  });
});

describe("landingPathHref", () => {
  it("round-trips through parseLandingPath", () => {
    const query = landingPathHref("meet_people").split("?path=")[1];
    expect(parseLandingPath(query)).toBe("meet_people");
  });
});

describe("landing text", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => void store.set(key, value),
        removeItem: (key: string) => void store.delete(key),
      },
    });
  });

  it("keeps the typed text, trimmed", () => {
    rememberLandingSearch("founder", "  fernlight.example  ");
    expect(readLandingText()).toBe("fernlight.example");
  });

  it("forgets the text when the box is empty", () => {
    rememberLandingSearch("founder", "something");
    rememberLandingSearch("founder", "   ");
    expect(readLandingText()).toBe("");
  });

  it("keeps the text through sign-up and back for the same goal", () => {
    rememberLandingSearch("founder", "fernlight.example");
    rememberLandingPath("founder");
    const back = landingHomeHref("founder").split("?path=")[1];
    expect(readLandingText(parseLandingPath(back))).toBe("fernlight.example");
  });

  it("drops an old search when another goal is picked later", () => {
    rememberLandingSearch("founder", "fernlight.example");
    expect(readLandingText("job_seeker")).toBe("");
    rememberLandingPath("job_seeker");
    expect(readLandingText()).toBe("");
  });

  it("clearLandingPath forgets the text too", () => {
    rememberLandingSearch("founder", "something");
    clearLandingPath();
    expect(readLandingText()).toBe("");
  });
});
