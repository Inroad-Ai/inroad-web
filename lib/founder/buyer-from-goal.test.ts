import { describe, expect, it } from "vitest";

import { buyerFromGoal } from "./buyer-from-goal";

const buyer = (goal: string) => buyerFromGoal(goal).buyer;

describe("buyerFromGoal", () => {
  it("takes the buyer the founder named", () => {
    expect(buyer("Find companies that train software engineers for labsprint.example")).toBe(
      "companies that train software engineers",
    );
    expect(buyer("find dental clinics for ledgerly.app")).toBe("dental clinics");
    expect(buyer("I want to sell ledgerly.app to design agencies.")).toBe("design agencies");
    expect(buyer("Find customers who are dentists for ledgerly.app")).toBe("dentists");
    expect(buyer("Get restaurants for our booking tool")).toBe("restaurants");
  });

  it("splits a city or country from the buyer", () => {
    expect(buyerFromGoal("Find local clinics in Karachi for ledgerly.app")).toEqual({
      buyer: "local clinics",
      where: { scope: "cities", countries: ["PK"], cities: ["Karachi"] },
    });
    expect(buyerFromGoal("find customers in Pakistan for ledgerly.app")).toEqual({
      buyer: "",
      where: { scope: "countries", countries: ["PK"], cities: [] },
    });
  });

  it("reads past several websites", () => {
    const gyms = {
      buyer: "gyms",
      where: { scope: "cities", countries: ["GB"], cities: ["Manchester"] },
    };
    expect(buyerFromGoal("find gyms in Manchester for fernfit.app and also hazel.app")).toEqual(
      gyms,
    );
    expect(buyerFromGoal("find gyms in Manchester for a.app, b.app and c.app")).toEqual(gyms);
    expect(buyerFromGoal("find customers for a.app and b.app, gyms in Manchester")).toEqual(gyms);
  });

  it("takes a city that is not on our list when the buyer is a local place", () => {
    expect(buyerFromGoal("find dental clinics in Leeds for ledgerly.app")).toEqual({
      buyer: "dental clinics",
      where: { scope: "cities", countries: [], cities: ["Leeds"] },
    });
    expect(buyerFromGoal("find software companies in Healthcare for ledgerly.app")).toEqual({
      buyer: "software companies in Healthcare",
      where: null,
    });
    expect(buyerFromGoal("find clinics in need of software for ledgerly.app").where).toBeNull();
  });

  it("does not take a line about the product for the buyer", () => {
    expect(buyer("Find customers for ledgerly.app, an invoicing tool")).toBe("");
    expect(buyer("Find customers for ledgerly.app, we sell invoicing")).toBe("");
  });

  it("says nothing when the sentence does not name a buyer", () => {
    for (const goal of [
      "Find customers for ledgerly.app",
      "Find my first customers",
      "Find customers for ledgerly.app and northcove.example",
      "Find investors for ledgerly.app",
      "find a way to grow ledgerly.app",
      "ledgerly.app",
      "",
    ]) {
      expect(buyer(goal)).toBe("");
    }
  });

  it("keeps words after in that are not a place", () => {
    expect(buyer("Find companies that work in fintech for ledgerly.app")).toBe(
      "companies that work in fintech",
    );
  });
});
