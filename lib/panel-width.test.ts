import { describe, expect, it } from "vitest";

import { clampPanel, PANEL_MIN, panelAfterKey, panelMax, savedPanel } from "./panel-width";

describe("clampPanel", () => {
  it("keeps the panel readable and some of the page in sight", () => {
    expect(clampPanel(100, 1440)).toBe(PANEL_MIN);
    expect(clampPanel(5000, 1440)).toBe(1320);
    expect(clampPanel(700.4, 1440)).toBe(700);
  });
  it("never asks for less than the smallest on a small screen", () => {
    expect(panelMax(300)).toBe(PANEL_MIN);
  });
});

describe("savedPanel", () => {
  it("reads a kept width", () => expect(savedPanel("720")).toBe(720));
  it.each([null, "", "wide", "-5", "12", "9999999", "7.5"])("ignores %s", (value) => {
    expect(savedPanel(value)).toBeNull();
  });
});

describe("panelAfterKey", () => {
  it("widens to the left and narrows to the right", () => {
    expect(panelAfterKey("ArrowLeft", 600, 1440)).toBe(648);
    expect(panelAfterKey("ArrowRight", 600, 1440)).toBe(552);
  });
  it("jumps to either end", () => {
    expect(panelAfterKey("Home", 600, 1440)).toBe(PANEL_MIN);
    expect(panelAfterKey("End", 600, 1440)).toBe(1320);
  });
  it("leaves every other key alone", () => expect(panelAfterKey("Tab", 600, 1440)).toBeNull());
});
