import { existsSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { GATED_PREFIXES } from "@/lib/auth-native/gated-routes";
import {
  jsonForScript,
  llmsText,
  OPEN_GRAPH,
  organizationJsonLd,
  PUBLIC_PATHS,
  publicPage,
  robotsRules,
  SITE_URL,
  sitemapEntries,
  softwareJsonLd,
} from "@/lib/site";

/** Width and height from a PNG's header. */
function pngSize(path: string) {
  const file = readFileSync(path);
  return { width: file.readUInt32BE(16), height: file.readUInt32BE(20) };
}

describe("sitemap and robots", () => {
  it("lists only pages that open without signing in", () => {
    for (const path of PUBLIC_PATHS) {
      expect(GATED_PREFIXES.some((prefix) => path.startsWith(prefix))).toBe(false);
    }
  });

  it("uses absolute addresses on the www host", () => {
    for (const { url } of sitemapEntries()) expect(url.startsWith(`${SITE_URL}/`)).toBe(true);
    expect(robotsRules().sitemap).toBe("https://www.introlee.com/sitemap.xml");
  });

  it("leaves out the sign in page, which is not to be indexed", () => {
    expect(PUBLIC_PATHS).not.toContain("/login");
  });

  it("never blocks a page the sitemap lists", () => {
    const { disallow } = robotsRules().rules;
    for (const path of PUBLIC_PATHS) {
      expect(disallow.some((prefix) => path.startsWith(prefix))).toBe(false);
    }
  });
});

describe("organization data", () => {
  it("has the name, a logo that exists and the social pages", () => {
    const data = organizationJsonLd();
    expect(data.name).toBe("IntroLee");
    expect(existsSync(`public${new URL(data.logo).pathname}`)).toBe(true);
    expect(data.sameAs).toContain("https://www.linkedin.com/company/introlee/");
    expect(data.sameAs.every((url) => url.startsWith("https://"))).toBe(true);
  });

  it("cannot close its own script tag", () => {
    const json = jsonForScript({ name: "</script><script>alert(1)</script>" });
    expect(json).not.toContain("<");
    expect(JSON.parse(json).name).toBe("</script><script>alert(1)</script>");
  });
});

describe("software data", () => {
  it("is published by the organization and is free to start", () => {
    const data = softwareJsonLd();
    expect(data.publisher["@id"]).toBe(organizationJsonLd()["@id"]);
    expect(data.offers.price).toBe("0");
  });
});

describe("share picture", () => {
  it("is the size the page says it is", () => {
    const [image] = OPEN_GRAPH.images;
    expect(pngSize(`public${image.url}`)).toEqual({ width: 1200, height: 630 });
    expect({ width: image.width, height: image.height }).toEqual({ width: 1200, height: 630 });
  });

  it("stays on a page that sets its own address", () => {
    expect(publicPage("/terms").openGraph.images).toEqual(OPEN_GRAPH.images);
    expect(publicPage("/terms").alternates.canonical).toBe("/terms");
  });
});

describe("llms.txt", () => {
  const text = llmsText();

  it("starts with the name and a one-line summary", () => {
    expect(text).toMatch(/^# IntroLee\n\n> .+\n/);
  });

  it("links every public page with an absolute address", () => {
    for (const { url } of sitemapEntries()) expect(text).toContain(`](${url})`);
    expect(text).not.toMatch(/\]\((?!https:\/\/)/);
  });
});
