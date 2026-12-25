import { describe, expect, it } from "vitest";

import { clockIn } from "./rules-clock";
import { firstCity } from "./settings-city";
import { settingsStores } from "./settings-store";

const run = (text: string, facts = {}) => ({ text, facts });
const zone = "Europe/Madrid";

describe("your time on the first day", () => {
  it("takes the city the person said they are in", () => {
    expect(firstCity("find", run("I sell cakes in Lahore"), zone)).toBe("Lahore");
    expect(firstCity("job", run("Design internship in Berlin or remote"), zone)).toBe("Berlin");
    expect(
      firstCity("meet", run("I want to meet founders in Tokyo. I am a nurse in Lagos"), zone),
    ).toBe("Lagos");
    expect(firstCity("job", run("design jobs", { 1: "Toronto" }), zone)).toBe("Toronto");
  });

  it("uses the clock of the computer when they said none", () => {
    expect(firstCity("find", run("Find me customers in London"), zone)).toBe("Madrid");
    expect(firstCity("map", run("health tech in Pakistan"), "Asia/Calcutta")).toBe("Kolkata");
    expect(firstCity("find", run(""), "America/New_York")).toBe("New York");
  });

  it("knows the time in those cities", () => {
    const now = new Date("2027-01-12T06:23:00Z");
    expect(clockIn("Tokyo", now)).toBe("15:23");
    expect(clockIn("Austin", now)).toBe("00:23");
  });

  it("leaves the busy example in Karachi", () => {
    expect(settingsStores.of("find").getInitial().city).toBe("Karachi");
  });
});
