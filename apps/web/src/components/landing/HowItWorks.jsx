import React from "react";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    title: "Join the commons in a minute",
    text: "Create a free account and choose your preferred language.",
  },
  {
    title: "Learn at your own pace",
    text: "Short lessons with readable notes that work on slow connections, with audio where available. Pick up on any device.",
  },
  {
    title: "Pass the final quiz",
    text: "Check what you've learned. Not there yet? Review and try again.",
  },
  {
    title: "Earn a verifiable certificate",
    text: "Download a certificate with a unique verification code.",
  },
  {
    title: "Discuss with your course group",
    text: "A private, moderated discussion for learners enrolled in the same course. Post, reply and report anything that breaks the rules.",
  },
];

// On wide screens the steps climb left to right, so the journey reads as a staircase.
const RISE = ["lg:mt-40", "lg:mt-[7.5rem]", "lg:mt-20", "lg:mt-10", "lg:mt-0"];

export default function HowItWorks() {
  return (
    <section
      id="how"
      className="mx-3 scroll-mt-4 rounded-xs bg-surface-green px-5 py-16 text-ink md:mx-4 md:px-8 md:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-leaf">How it works</p>
        <h2 className="section-heading mt-3 max-w-3xl">Designed to teach at community scale</h2>

        <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:mt-2 lg:grid-cols-5 lg:items-start lg:gap-7">
          {STEPS.map(({ title, text }, i) => {
            const last = i === STEPS.length - 1;
            return (
              <li
                key={title}
                className={cn("border-t-[3px] pt-4", RISE[i], last ? "border-leaf" : "border-ink")}
              >
                <span
                  className={cn(
                    "block text-5xl font-medium tabular-nums leading-none tracking-[-0.04em]",
                    last && "text-leaf",
                  )}
                >
                  0{i + 1}
                </span>
                <h3 className="mt-4 text-xl font-medium leading-tight tracking-tight">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-steel">{text}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
