import { beforeEach, expect, it } from "vitest";

import { INFO } from "./data";
import { sessionStore, signIn } from "./session";
import { settingsStores } from "./settings-store";
import { nameFromSignUp, nameOfEmail, signAs } from "./setup-sign";
import { setupStore } from "./setup-store";
import { PIPELINE_KEYS } from "./types";

beforeEach(() => {
  sessionStore.reset();
  setupStore.reset();
  for (const key of PIPELINE_KEYS) settingsStores.of(key).reset();
});
const names = () => PIPELINE_KEYS.map((key) => settingsStores.of(key).get().name);

it("reads a name from an email", () => {
  expect(nameOfEmail("ravi@shoes.example")).toBe("Ravi");
  expect(nameOfEmail("ravi.menon+news@shoes.example")).toBe("Ravi Menon");
  expect(nameOfEmail("info@shoes.example")).toBe("Shoes");
});

it("uses the sign-up name everywhere until the person signs", () => {
  signIn("ravi@shoes.example");
  nameFromSignUp(true);
  expect(new Set(names())).toEqual(new Set(["Ravi"]));
  signAs("Ravi Menon");
  nameFromSignUp(true);
  expect(new Set(names())).toEqual(new Set(["Ravi Menon"]));
});

it("leaves the example people alone", () => {
  nameFromSignUp(false);
  expect(names()).toEqual(PIPELINE_KEYS.map((key) => INFO[key].person));
});

it("gives nobody the name of an example person when they skip the sign-in", () => {
  nameFromSignUp(true);
  expect(new Set(names())).toEqual(new Set([""]));
});
