import { describe, expect, it } from "vitest";

import { openRecord, showingRecord } from "./open-record";

const ID = "3f0c1a52-7f8e-4a1b-9c2d-5e6f7a8b9c0d";

describe("openRecord", () => {
  it.each(["companies", "contacts", "messages", "conversations"])("reads /%s/<id>", (page) => {
    expect(openRecord(`/${page}/${ID}`)).toBe(ID);
    expect(openRecord(`/${page}/${ID}/before`)).toBe(ID);
  });

  it.each(["/companies", "/companies/competitors", `/projects/${ID}`, "/overview", ""])(
    "is nothing on %s",
    (path) => expect(openRecord(path)).toBeNull(),
  );

  it("is the open panel's record when the address has none, until it closes", () => {
    const close = showingRecord(ID);
    expect(openRecord("/companies/customers/1")).toBe(ID);
    close();
    expect(openRecord("/companies/customers/1")).toBeNull();
  });
});
