"use client";

import React from "react";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/landing/HeroSection";
import { ScenarioPreviewSection } from "@/components/landing/ScenarioPreviewSection";
import { JourneySection } from "@/components/landing/JourneySection";
import { ScoringExplainerSection } from "@/components/landing/ScoringExplainerSection";
import { SampleReportSection } from "@/components/landing/SampleReportSection";
import { CareerTreeWheelSection } from "@/components/landing/CareerTreeWheelSection";
import { OpportunityCoverflowSection } from "@/components/landing/OpportunityCoverflowSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { PageVine } from "@/components/landing/PageVine";

export default function LandingPage() {
  return (
    <>
      <SmoothScroll />
      <Navbar />
      <div className="legit-route-enter relative flex min-h-screen flex-col bg-light-background">
        <main id="top" className="flex-1">
          <HeroSection />
          <ScenarioPreviewSection />
          <JourneySection />
          <ScoringExplainerSection />
          <SampleReportSection />
          <CareerTreeWheelSection />
          <OpportunityCoverflowSection />
          <PricingSection />
          <FaqSection />
        </main>
        <Footer />
        <PageVine />
      </div>
    </>
  );
}
