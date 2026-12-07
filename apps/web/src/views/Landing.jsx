"use client";
import React from "react";
import SiteNav from "@/components/landing/SiteNav";
import Hero from "@/components/landing/Hero";
import IntroVideo from "@/components/landing/IntroVideo";
import Impact from "@/components/landing/Impact";
import PillarsSection from "@/components/landing/PillarsSection";
import HowItWorks from "@/components/landing/HowItWorks";
import ThreeLayers from "@/components/landing/ThreeLayers";
import CtaFooter from "@/components/landing/CtaFooter";

export default function Landing() {
  return (
    <div className="bg-white font-landing">
      <SiteNav />
      <Hero />
      <Impact />
      <PillarsSection />
      <HowItWorks />
      <IntroVideo />
      <ThreeLayers />
      <CtaFooter />
    </div>
  );
}
