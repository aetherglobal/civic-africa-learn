"use client";
import React from "react";
import SiteNav from "@/components/landing/SiteNav";
import Hero from "@/components/landing/Hero";
import CoursesSection from "@/components/landing/CoursesSection";
import IntroVideo from "@/components/landing/IntroVideo";
import PillarsSection from "@/components/landing/PillarsSection";
import HowItWorks from "@/components/landing/HowItWorks";
import LanguageSection from "@/components/landing/LanguageSection";
import FellowshipSection from "@/components/landing/FellowshipSection";
import Impact, { PartnerStrip } from "@/components/landing/Impact";
import FaqSection from "@/components/landing/FaqSection";
import ContactSection from "@/components/landing/ContactSection";
import CtaFooter from "@/components/landing/CtaFooter";

export default function Landing() {
  return (
    <div className="bg-white font-landing">
      <SiteNav />
      <Hero />
      {/* One gap between and below every section (also used on the footer); the partner strip sits flush under the hero. Sections carry no outer vertical padding of their own. */}
      <div className="flex flex-col gap-20 md:gap-32">
        <PartnerStrip />
        <CoursesSection />
        <PillarsSection />
        <FellowshipSection />
        <HowItWorks />
        <LanguageSection />
        <Impact />
        <IntroVideo />
        <FaqSection />
        <ContactSection />
      </div>
      <CtaFooter />
    </div>
  );
}
