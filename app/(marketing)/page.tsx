import type { Metadata } from "next";

import { LandingView } from "@/components/composed/landing/LandingView";
import { HERO, LANDING } from "@/lib/landing/landing-copy";

export const metadata: Metadata = {
  title: `${HERO.titleTop} ${HERO.titleBottom.replace(/\.$/, "")} - InRoad`,
  description: LANDING.founder.hero.lede,
};

export default function LandingPage() {
  return <LandingView />;
}
