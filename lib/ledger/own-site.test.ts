import { describe, expect, it } from "vitest";

import { readAddress } from "./own-site";

describe("readAddress", () => {
  it.each([
    ["shop.example", "shop.example"],
    [" https://www.Shop.example/home?x=1 ", "shop.example"],
    ["my-shop.co.example", "my-shop.co.example"],
  ])("reads %s", (typed, host) => expect(readAddress(typed)).toBe(host));

  it.each(["", "shop", "my shop.example", "https://", "shop."])("does not take %j", (typed) =>
    expect(readAddress(typed)).toBeNull(),
  );
});
