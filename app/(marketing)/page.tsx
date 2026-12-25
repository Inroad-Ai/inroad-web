import type { Metadata } from "next";

import { LandingView } from "@/components/composed/landing/LandingView";
import { LANDING } from "@/lib/landing/landing-copy";

export const metadata: Metadata = {
  title: `${LANDING.founder.hero.title} - InRoad`,
  description: LANDING.founder.hero.lede,
};

export default function LandingPage() {
  return <LandingView />;
}
