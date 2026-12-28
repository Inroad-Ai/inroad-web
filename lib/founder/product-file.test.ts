import { describe, expect, it } from "vitest";

import { firstProduct, intentFromAnswers } from "./first-product";
import { answersFromFile, MAX_PRODUCT_FILE_BYTES, productFileError } from "./product-file";

const said = (value: string) => ({ value, quote: value, url: "" });
const found = {
  name: said("LabSprint"),
  one_liner: said("Docker labs for new hires"),
  price: said("$20 a month"),
  segments: [{ name: "DevOps teams", why: "They train hires", quote: "", url: "" }],
};

describe("productFileError", () => {
  it("takes PDF, DOCX and TXT up to 5 MB", () => {
    expect(productFileError({ name: "a.PDF", size: 10 })).toBeNull();
    expect(productFileError({ name: "a.png", size: 10 })).toContain("PDF");
    expect(productFileError({ name: "a.txt", size: MAX_PRODUCT_FILE_BYTES + 1 })).toContain("5 MB");
    expect(productFileError({ name: "a.txt", size: 0 })).toContain("empty");
  });
});

describe("answersFromFile", () => {
  it("keeps what the founder typed when there is no website", () => {
    const answers = { ...firstProduct("", null), hasSite: false, name: "Mine" };
    const next = answersFromFile(answers, found, "a.pdf");
    expect(next.name).toBe("Mine");
    expect(next.oneLiner).toBe("Docker labs for new hires");
    expect(next.buyers).toEqual(["DevOps teams"]);
  });

  it("is saved with a website, so the site read only fills the rest", () => {
    const answers = { ...firstProduct("", "Acme"), website: "labsprint.example.com" };
    const merged = { ...answers, ...answersFromFile(answers, found, "a.pdf") };
    const intent = intentFromAnswers(merged);
    expect(intent.product?.name).toBe("LabSprint");
    expect(intent.product?.price).toBe("$20 a month");
    expect(intent.customer_types.map((type) => type.name)).toEqual(["DevOps teams"]);
  });
});
