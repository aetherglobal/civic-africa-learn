"use client";
import React, { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";

const VIDEO_URL = "/media/intro.mp4";
const POSTER_URL = "/media/intro-poster.jpg";

export default function IntroVideo() {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);

  const play = () => {
    setPlaying(true);
    ref.current?.play();
  };

  return (
    <section id="intro" className="scroll-mt-4 bg-white px-5 md:px-8">
      <div className="mx-auto max-w-5xl text-center">
        <h2 className="section-heading mx-auto max-w-4xl text-ink">
          Join the Africa Civic Commons community today.
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-neutral-500 md:text-lg">
          See how learners, organisers and partners use civic knowledge to follow mining revenue from the
          national budget to their own district.
        </p>

        <div className="relative mt-12 overflow-hidden rounded-xs bg-night shadow-[0_40px_80px_-40px_rgba(13,59,41,0.55)]">
          <video
            ref={ref}
            src={VIDEO_URL}
            poster={POSTER_URL}
            preload="none"
            playsInline
            controls={playing}
            onEnded={() => setPlaying(false)}
            className="aspect-video w-full object-cover"
          />
          {!playing && (
            <button
              type="button"
              onClick={play}
              aria-label="Play the 26-second introduction video"
              className="group absolute inset-0 flex items-end justify-end p-5 md:p-8"
            >
              <span className="inline-flex items-center gap-3 rounded-full bg-volt py-2 pl-2 pr-5 text-sm font-semibold text-night shadow-lg transition group-hover:scale-105">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-night text-volt">
                  <svg viewBox="0 0 16 16" className="ml-0.5 h-4 w-4" fill="currentColor" aria-hidden>
                    <path d="M4 2.5v11l9-5.5z" />
                  </svg>
                </span>
                Watch · 0:26
              </span>
            </button>
          )}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/register"
            className="group inline-flex items-center gap-2 rounded-xs bg-pine px-7 py-4 font-medium text-white transition hover:bg-pine-hover"
          >
            Create your free account
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href="/courses"
            className="inline-flex items-center gap-2 rounded-xs border border-neutral-300 px-7 py-4 text-ink transition hover:bg-surface"
          >
            Browse the catalog
          </Link>
        </div>
      </div>
    </section>
  );
}
