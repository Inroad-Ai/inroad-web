import { describe, expect, it } from "vitest";

import { navFor } from "./config";
import { MEET_TABS, meetTab } from "./meet-tabs";

describe("meetTab", () => {
  it("names the tab a page and the pages below it belong to", () => {
    expect(meetTab("/overview")).toBe("/overview");
    expect(meetTab("/contacts/123")).toBe("/contacts");
    expect(meetTab("/conversations/123/before")).toBe("/conversations");
  });

  it("keeps research results under Home", () => {
    expect(meetTab("/findings")).toBe("/overview");
  });

  it("keeps Side by side under People", () => {
    expect(meetTab("/compare")).toBe("/contacts");
  });

  it("leaves every other page to More", () => {
    expect(meetTab("/rules")).toBeNull();
    expect(meetTab("/contacts-export")).toBeNull();
    expect(meetTab("")).toBeNull();
  });

  it("uses the same words, icons and addresses as the menu", () => {
    const menu = navFor("meet_people").flatMap((group) => group.items);
    for (const tab of MEET_TABS) {
      expect(menu).toContainEqual(
        expect.objectContaining({ href: tab.href, label: tab.label, icon: tab.icon }),
      );
    }
  });
});
