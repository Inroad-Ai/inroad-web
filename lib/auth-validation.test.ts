import { describe, expect, it } from "vitest";

import {
  PASSWORD_RULE,
  emailBlurError,
  firstInvalidField,
  validateAuthFields,
} from "./auth-validation";

const filled = {
  email: "ada@example.com",
  password: "correct horse",
  confirmPassword: "correct horse",
};

describe("validateAuthFields", () => {
  it("accepts a complete login", () => {
    expect(validateAuthFields("login", { ...filled, confirmPassword: "" })).toEqual({});
  });

  it("names each empty field on login, and never asks for a confirmation", () => {
    expect(validateAuthFields("login", { email: "", password: "", confirmPassword: "" })).toEqual({
      email: "Enter your email address.",
      password: "Enter your password.",
    });
  });

  it("does not apply the length rule to an existing login password", () => {
    expect(validateAuthFields("login", { ...filled, password: "short" })).toEqual({});
  });

  it("treats a whitespace-only email as empty", () => {
    expect(validateAuthFields("login", { ...filled, email: "   " }).email).toBe(
      "Enter your email address.",
    );
  });

  it("flags a malformed email", () => {
    expect(validateAuthFields("login", { ...filled, email: "ada@" }).email).toBe(
      "That doesn't look like a real email.",
    );
  });

  it("accepts a complete signup", () => {
    expect(validateAuthFields("signup", filled)).toEqual({});
  });

  it("asks for a password, the length rule and a matching confirmation on signup", () => {
    expect(
      validateAuthFields("signup", { email: "ada@example.com", password: "", confirmPassword: "" }),
    ).toEqual({ password: "Choose a password.", confirmPassword: "Type your password again." });
    expect(
      validateAuthFields("signup", { ...filled, password: "short", confirmPassword: "short" }),
    ).toEqual({ password: PASSWORD_RULE });
    expect(validateAuthFields("signup", { ...filled, confirmPassword: "different one" })).toEqual({
      confirmPassword: "Those passwords don't match.",
    });
  });
});

describe("emailBlurError", () => {
  it("stays quiet for an empty field, so tabbing past it does not nag", () => {
    expect(emailBlurError("")).toBeNull();
    expect(emailBlurError("  ")).toBeNull();
  });

  it("reports a typed value that is not an email", () => {
    expect(emailBlurError("ada")).toBe("That doesn't look like a real email.");
  });

  it("passes a valid email, with surrounding spaces", () => {
    expect(emailBlurError(" ada@example.com ")).toBeNull();
  });
});

describe("firstInvalidField", () => {
  it("returns the topmost field with an error", () => {
    expect(firstInvalidField({ confirmPassword: "x", password: "y" })).toBe("password");
    expect(firstInvalidField({ email: "x", confirmPassword: "y" })).toBe("email");
  });

  it("returns null when there are no errors", () => {
    expect(firstInvalidField({})).toBeNull();
  });
});
