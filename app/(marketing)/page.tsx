import type { Metadata } from "next";

import { LandingView } from "@/components/composed/landing/LandingView";
import { HERO, LANDING } from "@/lib/landing/landing-copy";
import { jsonForScript, organizationJsonLd, publicPage, softwareJsonLd } from "@/lib/site";

export const metadata: Metadata = {
  title: `${HERO.titleTop} ${HERO.titleBottom.replace(/\.$/, "")} - IntroLee`,
  description: LANDING.founder.hero.lede,
  ...publicPage("/"),
};

export default function LandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonForScript([organizationJsonLd(), softwareJsonLd()]),
        }}
      />
      <LandingView />
    </>
  );
}
