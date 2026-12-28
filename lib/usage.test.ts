import { expect, it } from "vitest";

import { usageLines } from "./usage";

it("shows only the limits of the pipelines the person has", () => {
  const items = [
    { key: "job_searches", used: 2, limit: 5, period: "hour", resets_in: 1500 },
    { key: "people_searches", used: 0, limit: 20, period: "day", resets_in: 0 },
  ] as const;
  expect(usageLines([...items], ["job_seeker"])).toEqual([
    {
      key: "job_searches",
      label: "Job searches",
      value: "2 of 5 this hour",
      resets: "Starts again in 25 minutes",
    },
  ]);
  expect(usageLines([...items], ["meet_people"])[0]).toMatchObject({
    value: "0 of 20 today",
    resets: null,
  });
});
