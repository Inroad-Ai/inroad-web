import { GATED_PREFIXES } from "@/lib/auth-native/gated-routes";
import {
  CONNECTORS,
  FAQ,
  HERO,
  LANDING,
  REPO_URL,
  SOCIAL_LINKS,
  STEPS,
} from "@/lib/landing/landing-copy";
import { LEGAL } from "@/lib/legal";

/** introlee.com redirects here, so absolute links use the www address. */
export const SITE_URL = "https://www.introlee.com";
export const SITE_NAME = "IntroLee";
export const SITE_DESCRIPTION =
  "Find customers, find a job, meet people or explore a market. Nothing is sent unless you approve it or turn on automatic sending.";

const absolute = (path: string) => new URL(path, SITE_URL).toString();

/** A page that sets its own openGraph replaces the layout's, so spread this into it. */
export const OPEN_GRAPH = {
  type: "website",
  siteName: SITE_NAME,
  locale: "en_US",
  images: [
    {
      url: "/share.png",
      width: 1200,
      height: 630,
      alt: `${SITE_NAME}. ${HERO.titleTop} ${HERO.titleBottom}`,
    },
  ],
};

/** The canonical address and share card for one public page. */
export function publicPage(path: string) {
  return { alternates: { canonical: path }, openGraph: { ...OPEN_GRAPH, url: path } };
}

// "/login" is left out because it asks search engines not to list it.
export const PUBLIC_PATHS = ["/", "/signup", "/privacy", "/terms"] as const;

export function sitemapEntries() {
  return PUBLIC_PATHS.map((path) => ({ url: absolute(path) }));
}

export function robotsRules() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", ...GATED_PREFIXES] },
    sitemap: absolute("/sitemap.xml"),
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: absolute("/"),
    logo: absolute("/logo.png"),
    description: SITE_DESCRIPTION,
    parentOrganization: {
      "@type": "Organization",
      name: LEGAL.operator,
    },
    sameAs: [...SOCIAL_LINKS.map((link) => link.href), REPO_URL],
  };
}

export function softwareJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    url: absolute("/"),
    description: SITE_DESCRIPTION,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

/** JSON for a script tag. "<" is escaped so no value can close the tag. */
export function jsonForScript(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/** The guide AI assistants read at /llms.txt. Format: https://llmstxt.org */
export function llmsText() {
  const link = (label: string, url: string, note: string) => `- [${label}](${url}): ${note}`;
  return [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `${SITE_NAME} is open source and free to start, with no card needed. It is a project of the ${LEGAL.operator}.`,
    "",
    "## What it does",
    "",
    ...Object.values(LANDING).map(({ hero }) => `- ${hero.title}: ${hero.lede}`),
    "",
    "## How it works",
    "",
    ...STEPS.map((step, i) => `${i + 1}. ${step.title}: ${step.body}`),
    "",
    "## Accounts you can connect",
    "",
    ...CONNECTORS.map((connector) => `- ${connector.name}: ${connector.body}`),
    "",
    "## Common questions",
    "",
    ...FAQ.flatMap(({ q, a }) => [`### ${q}`, "", a, ""]),
    "## Pages",
    "",
    link("Home", absolute("/"), "what IntroLee does, with examples"),
    link("Create an account", absolute("/signup"), "start for free"),
    link("Sign in", absolute("/login"), "for people who have an account"),
    link("Privacy Policy", absolute("/privacy"), "what is collected, why and how to delete it"),
    link("Terms of Service", absolute("/terms"), "the rules for using IntroLee"),
    "",
    "## Optional",
    "",
    link("Source code", REPO_URL, "the public repositories"),
    ...SOCIAL_LINKS.map((social) =>
      link(social.label, social.href, `${SITE_NAME} on ${social.label}`),
    ),
    "",
  ].join("\n");
}
