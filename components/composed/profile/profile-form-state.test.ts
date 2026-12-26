import { describe, expect, it } from "vitest";

import {
  emptyFormState,
  hasResumeData,
  missingRequiredFields,
  saveStatus,
} from "./profile-form-state";

describe("missingRequiredFields", () => {
  it("lists every blank required field on an empty form", () => {
    expect(missingRequiredFields(emptyFormState())).toEqual([
      "first name",
      "last name",
      "email",
      "phone",
      "a target role (Search preferences)",
      "a work preference (Search preferences)",
    ]);
  });

  it("treats whitespace as blank and skips filled fields", () => {
    const form = { ...emptyFormState(), firstName: "Ada", lastName: "  ", email: "a@b.co" };
    expect(missingRequiredFields(form)).toEqual([
      "last name",
      "phone",
      "a target role (Search preferences)",
      "a work preference (Search preferences)",
    ]);
  });

  it("is empty once every required field is filled", () => {
    const form = {
      ...emptyFormState(),
      firstName: "Ada",
      lastName: "Lovelace",
      email: "a@b.co",
      phone: "+1 555 0100",
      targetRoles: ["Backend Engineer"],
      workPreference: ["remote" as const],
    };
    expect(missingRequiredFields(form)).toEqual([]);
  });
});

describe("saveStatus", () => {
  const base = { isDirty: false, saved: false, missing: [] as string[] };

  it("asks a new account for its details and names what is missing", () => {
    const status = saveStatus({ ...base, hasProfile: false, missing: ["email", "phone"] });
    expect(status.message).toBe("Add your details to create your profile");
    expect(status.note).toBe("Still needed: email, phone.");
    expect(status.canSave).toBe(false);
  });

  it("enables saving a new profile once nothing is missing, even if not dirty", () => {
    const status = saveStatus({ ...base, hasProfile: false });
    expect(status.canSave).toBe(true);
    expect(status.note).toBeNull();
  });

  it("reports a saved profile as up to date with Save disabled", () => {
    const status = saveStatus({ ...base, hasProfile: true });
    expect(status).toMatchObject({ message: "Your profile is up to date.", canSave: false });
    expect(saveStatus({ ...base, hasProfile: true, isDirty: true, saved: true }).canSave).toBe(
      false,
    );
  });

  it("enables Save when a saved profile has unsaved changes", () => {
    const status = saveStatus({ ...base, hasProfile: true, isDirty: true });
    expect(status.canSave).toBe(true);
    expect(status.tone).toBe("pending");
  });
});

describe("hasResumeData", () => {
  it("does not treat skills typed in or found during setup as a resume", () => {
    expect(hasResumeData({ ...emptyFormState(), skills: ["Python"], summary: "Engineer" })).toBe(
      false,
    );
  });
});
