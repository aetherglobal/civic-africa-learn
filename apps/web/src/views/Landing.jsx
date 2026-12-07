"use client";
import React from "react";
import SiteNav from "@/components/landing/SiteNav";
import Hero from "@/components/landing/Hero";
import About from "@/components/landing/About";
import WhyCivic from "@/components/landing/WhyCivic";
import CoursesSection from "@/components/landing/CoursesSection";
import IntroVideo from "@/components/landing/IntroVideo";
import PillarsSection from "@/components/landing/PillarsSection";
import HowItWorks from "@/components/landing/HowItWorks";
import ThreeLayers from "@/components/landing/ThreeLayers";
import CtaFooter from "@/components/landing/CtaFooter";

export default function Landing() {
  return (
    <div className="bg-white font-landing">
      <SiteNav />
      <Hero />
      <About />
      <WhyCivic />
      <PillarsSection />
      <CoursesSection />
      <HowItWorks />
      <IntroVideo />
      <ThreeLayers />
      <CtaFooter />
    </div>
  );
}
