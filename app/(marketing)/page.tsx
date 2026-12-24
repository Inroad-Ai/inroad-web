import type { Metadata } from "next";

import { Faq } from "@/components/composed/landing/Faq";
import { FinalCta } from "@/components/composed/landing/FinalCta";
import { Footer } from "@/components/composed/landing/Footer";
import { Hero } from "@/components/composed/landing/Hero";
import { HowItWorks } from "@/components/composed/landing/HowItWorks";
import { Journeys } from "@/components/composed/landing/Journeys";
import { Nav } from "@/components/composed/landing/Nav";
import { Trust } from "@/components/composed/landing/Trust";
import { HERO } from "@/lib/landing/landing-copy";

export const metadata: Metadata = {
  title: `${HERO.title} - Inroad`,
  description: HERO.lede,
};

export default function LandingPage() {
  return (
    <>
      <Nav />
      <main id="main-content">
        <Hero />
        <Journeys />
        <HowItWorks />
        <Trust />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
