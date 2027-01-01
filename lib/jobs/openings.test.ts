import { describe, expect, it } from "vitest";

import type { Role } from "@/lib/workspace/types";

import { openingsWithPlaces } from "./openings";

type Read = Parameters<typeof openingsWithPlaces>[1];

const role = (id: string, title: string): Role => ({
  id,
  title,
  where: "Matches your target Data Analyst",
  evidence: "Listed on jobs.example.com",
  fit: 70,
});

const posting = (title: string, url: string, more: object) => ({
  title,
  url,
  external_id: null,
  location: null,
  remote: null,
  department: null,
  employment_type: null,
  posted_at: null,
  apply_url_state: "verified",
  ...more,
});

const detail = {
  matched_role_title: "Data Analyst",
  matched_role_url: "https://jobs.example.com/1",
  match_facts: { place: "Worldwide", workplace: "remote" },
  fitting_roles: [
    { key: "a", title: "Data Analyst", url: "https://jobs.example.com/1" },
    { key: "b", title: "Data Engineer", url: "https://jobs.example.com/2" },
    { key: "c", title: "Data Lead", url: "https://jobs.example.com/3" },
  ],
  latest_research: {
    hiring: {
      role_postings: [
        posting("Data Analyst", "https://jobs.example.com/1", { location: "Rome, Malta" }),
        posting("Data Engineer", "https://jobs.example.com/2", {
          location: "Leeds, United Kingdom",
          workplace_type: "On-site",
        }),
      ],
    },
  },
} as unknown as Read;

describe("openingsWithPlaces", () => {
  it("says the header's place for the job the page is about", () => {
    expect(openingsWithPlaces([role("a", "Data Analyst")], detail)[0].where).toBe(
      "Worldwide. Remote",
    );
  });

  it("says the posting's own place for the others", () => {
    expect(openingsWithPlaces([role("b", "Data Engineer")], detail)[0].where).toBe(
      "Leeds, United Kingdom. On site",
    );
  });

  it("never puts a reason where the place goes", () => {
    expect(openingsWithPlaces([role("c", "Data Lead")], detail)[0].where).toBe("");
  });

  it("falls back to the posting when the match has no place", () => {
    const bare = { ...detail, match_facts: null };
    expect(openingsWithPlaces([role("a", "Data Analyst")], bare)[0].where).toBe("Rome, Malta");
  });

  it("does not say remote twice", () => {
    const hiring = {
      role_postings: [
        posting("Data Engineer", "https://jobs.example.com/2", {
          location: "Berlin (Remote)",
          remote: true,
        }),
      ],
    };
    const told = { ...detail, latest_research: { hiring } } as unknown as Read;
    expect(openingsWithPlaces([role("b", "Data Engineer")], told)[0].where).toBe("Berlin (Remote)");
  });
});
