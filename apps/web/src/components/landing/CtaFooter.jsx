import React from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { Image } from "@/components/ui/image";

export default function CtaFooter() {
  return (
    <>
      <section
        aria-labelledby="course-cta-heading"
        className="bg-white px-5 pb-16 pt-16 text-[#111713] md:px-8 md:pb-20 md:pt-20"
      >
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-10 rounded-[28px] bg-[#0D3B29] px-8 py-12 text-white md:flex-row md:items-center md:px-16 md:py-20">
          <h2
            id="course-cta-heading"
            className="max-w-2xl text-4xl font-semibold leading-[1.04] tracking-tight md:text-6xl"
          >
            Pick a course. Start today.
          </h2>
          <Link
            href="/courses"
            className="inline-flex shrink-0 items-center gap-5 rounded-full bg-[#CCFF00] px-8 py-5 text-lg font-semibold text-[#111713] transition hover:bg-[#D9FF46]"
          >
            Explore courses <ArrowRight className="h-6 w-6" />
          </Link>
        </div>
      </section>
      <footer className="bg-white px-5 pb-16 pt-0 text-[#111713] md:px-8 md:pb-20">
        <div className="mx-auto max-w-7xl border-t border-[#E2E8E5] pt-12 md:pt-14">
          <div className="grid gap-12 pb-14 md:grid-cols-[1.5fr_1fr_1fr] md:gap-16">
            <div>
              <Link href="/" className="inline-flex items-center" aria-label="Africa Civic Commons home">
                <Image
                  src="/media/logo-wide.png"
                  alt="Africa Civic Commons"
                  fittingType="fit"
                  originWidth={1024}
                  originHeight={495}
                  className="h-16 w-40 brightness-0"
                />
              </Link>
              <p className="mt-5 max-w-md text-lg leading-8 text-[#4B5B70]">
                Free civic learning about public resources, for Ghana and Africa.
              </p>
            </div>

            <nav aria-label="Learn">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#64748B]">Learn</h2>
              <ul className="mt-5 space-y-3 text-base">
                <li>
                  <Link href="/courses" className="transition-colors hover:text-[#0D3B29]">
                    All courses
                  </Link>
                </li>
                <li>
                  <a href="#how" className="transition-colors hover:text-[#0D3B29]">
                    How it works
                  </a>
                </li>
                <li>
                  <Link href="/register" className="transition-colors hover:text-[#0D3B29]">
                    Create account
                  </Link>
                </li>
              </ul>
            </nav>

            <nav aria-label="Civic Ghana">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#64748B]">Civic Ghana</h2>
              <ul className="mt-5 space-y-3 text-base">
                <li>
                  <a href="#about" className="transition-colors hover:text-[#0D3B29]">
                    About
                  </a>
                </li>
              </ul>
            </nav>
          </div>
          <div className="border-t border-[#E2E8E5] pt-6 text-sm text-[#64748B]">
            © {new Date().getFullYear()} Africa Civic Commons. All rights reserved.
          </div>
        </div>
      </footer>
    </>
  );
}
