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
import FaqSection from "@/components/landing/FaqSection";
import ContactSection from "@/components/landing/ContactSection";
import CtaFooter from "@/components/landing/CtaFooter";

export default function Landing() {
  return (
    <div className="bg-white font-landing">
      <SiteNav />
      <Hero />
      {/* One gap above, between and below every section (also used inside Impact and on the footer). Sections carry no outer vertical padding of their own. */}
      <div className="flex flex-col gap-20 pt-20 md:gap-32 md:pt-32">
        <Impact />
        <PillarsSection />
        <CoursesSection />
        <HowItWorks />
        <IntroVideo />
        <ThreeLayers />
        <FaqSection />
        <ContactSection />
      </div>
      <CtaFooter />
    </div>
  );
}
