import { describe, expect, it } from "vitest";

import type { ProductReadRun, ProductSuggestion } from "@/lib/api-client/client";

import { firstSearch } from "./first-search";
import { homeStep } from "./home-step";
import { intentOf } from "./product";

const saved = intentOf({});

const read = (change: Partial<ProductReadRun>): ProductReadRun => ({
  run_id: "r1",
  status: "completed",
  website: "https://www.slow.example/",
  then_search: true,
  created_at: "2026-12-30T10:00:00Z",
  ...change,
});

const said = (value: string) => ({ value, quote: value, url: "https://slow.example" });
const product = {
  name: said("Slow"),
  one_liner: said("Booking software for clinics."),
  description: said("Booking software for clinics."),
  category: said("Booking software"),
  who_pays: [said("Clinic manager")],
} as unknown as ProductSuggestion;

describe("firstSearch", () => {
  it("says the site did not open when the read ends without a product", () => {
    for (const run of [
      read({ product: null, notes: ["We could not read enough text on that website."] }),
      read({ status: "failed", error: "Timed out" }),
    ]) {
      const first = firstSearch(saved, run, null);
      expect(first).toEqual({ phase: "unread", website: "https://www.slow.example/" });
      const step = homeStep(first);
      expect(step.title).toBe("We couldn't open your site");
      expect(step.why).toContain("slow.example did not open");
      expect(`${step.title} ${step.why}`).not.toContain("filled in");
    }
  });

  it("starts only once the site gave us a product", () => {
    expect(firstSearch(saved, read({ status: "running" }), null).phase).toBe("reading");
    expect(firstSearch(saved, read({ product }), null).phase).toBe("starting");
  });

  it("keeps what the site gave us when the search does not start", () => {
    const first = firstSearch(saved, read({ product }), "Too many searches today.");
    expect(first).toMatchObject({ phase: "stopped", error: "Too many searches today." });
    expect(homeStep(first).title).toBe("Your first search did not start");
  });

  it("is over when nothing was read", () => {
    expect(firstSearch(saved, null, null).phase).toBe("none");
  });
});
