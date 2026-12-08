"use client";
import React from "react";
import SiteNav from "@/components/landing/SiteNav";
import Hero from "@/components/landing/Hero";
import CoursesSection from "@/components/landing/CoursesSection";
import IntroVideo from "@/components/landing/IntroVideo";
import PillarsSection from "@/components/landing/PillarsSection";
import HowItWorks from "@/components/landing/HowItWorks";
import ThreeLayers from "@/components/landing/ThreeLayers";
import Impact from "@/components/landing/Impact";
import CtaFooter from "@/components/landing/CtaFooter";

export default function Landing() {
  return (
    <div className="bg-white font-landing">
      <SiteNav />
      <Hero />
      <Impact />
      <PillarsSection />
      <CoursesSection />
      <HowItWorks />
      <IntroVideo />
      <ThreeLayers />
      <CtaFooter />
    </div>
  );
}
