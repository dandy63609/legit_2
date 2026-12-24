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
import { FeatureTabsSection } from "@/components/landing/FeatureTabsSection";
import { CareerTreeWheelSection } from "@/components/landing/CareerTreeWheelSection";
import { OpportunityCoverflowSection } from "@/components/landing/OpportunityCoverflowSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { FaqSection } from "@/components/landing/FaqSection";

export default function LandingPage() {
  return (
    <>
      <SmoothScroll />
      <Navbar />
      <div className="legit-route-enter flex min-h-screen flex-col bg-light-background">
        <main id="top" className="flex-1">
          <HeroSection />
          <ScenarioPreviewSection />
          <JourneySection />
          <ScoringExplainerSection />
          <SampleReportSection />
          <CareerTreeWheelSection />
          <FeatureTabsSection />
          <OpportunityCoverflowSection />
          <PricingSection />
          <FaqSection />
        </main>
        <Footer />
      </div>
    </>
  );
}
