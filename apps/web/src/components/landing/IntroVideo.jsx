import React from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";

const VIDEO_URL = "/media/intro.mp4";

export default function IntroVideo() {
  return (
    <section
      id="intro"
      className="relative scroll-mt-4 overflow-hidden bg-[#11110e] px-5 py-20 md:px-8 md:py-28"
    >
      <div className="absolute -left-32 top-0 h-[34rem] w-[34rem] rounded-full bg-[#ccff00]/20 blur-[150px]" />
      <div className="absolute -right-32 bottom-0 h-[34rem] w-[34rem] rounded-full bg-[#ccff00]/10 blur-[150px]" />
      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#ccff00]">
          • Built by communities, for communities
        </p>
        <h2 className="tracking-tightest mb-5 text-3xl font-bold leading-[1.05] text-white md:text-5xl">
          Join the Africa Civic Commons community today.
        </h2>
        <p className="mx-auto mb-10 max-w-2xl text-base leading-relaxed text-white/60 md:text-lg">
          See how learners, organisers and partners are using open civic knowledge to hold power to account
          across the continent.
        </p>
        <div className="group relative overflow-hidden rounded-[28px] bg-black shadow-[0_30px_80px_-20px_rgba(204,255,0,0.25)] ring-1 ring-white/10">
          <video
            src={VIDEO_URL}
            controls
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.01]"
          />
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/register"
            className="group inline-flex items-center gap-2 rounded-xs bg-[#ccff00] px-7 py-4 font-semibold text-[#11110e] transition hover:brightness-95"
          >
            Create your free account
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href="/courses"
            className="inline-flex items-center gap-2 rounded-xs border border-emerald-300/50 px-7 py-4 text-white transition hover:bg-emerald-950/50"
          >
            Browse the catalog
          </Link>
        </div>
      </div>
    </section>
  );
}
