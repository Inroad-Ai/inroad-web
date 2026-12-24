import { expect, test } from "vitest";

import { emailProblem, fileProblem, fileSize, siteOfEmail } from "./setup-checks";

test("emails", () => {
  expect(emailProblem("sara@fernlight.example")).toBe("");
  expect(emailProblem(" sara@fernlight.example ")).toBe("");
  expect(emailProblem("sara@fernlight")).toContain("Add the ending");
  expect(emailProblem("")).not.toBe("");
  expect(emailProblem("sara")).toContain("@");
  expect(emailProblem("sa ra@x.com")).toContain("space");
  expect(emailProblem("a@b@c.com")).toContain("one @");
});

test("files", () => {
  expect(fileProblem({ name: "resume.PDF", size: 2000 })).toBe("");
  expect(fileProblem({ name: "resume.docx", size: 2000 })).toBe("");
  expect(fileProblem({ name: "photo.png", size: 2000 })).toBe("badfile");
  expect(fileProblem({ name: "resume.pdf", size: 0 })).toBe("badfile");
  expect(fileProblem({ name: "resume.pdf", size: 24 * 1024 * 1024 })).toBe("big");
  expect(fileSize(24 * 1024 * 1024)).toBe("24 MB");
  expect(fileSize(90)).toBe("1 KB");
});

test("the website behind an email", () => {
  expect(siteOfEmail("sara@fernlight.example")).toBe("fernlight.example");
  expect(siteOfEmail("sara@gmail.com")).toBe("");
});
