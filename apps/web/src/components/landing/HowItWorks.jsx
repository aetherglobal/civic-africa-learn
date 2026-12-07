import React, { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "@/components/icons";
import { Image } from "@/components/ui/image";
import { IMAGES } from "@/lib/civic";

const STEPS = [
  {
    tag: "Sign up",
    title: "Join the commons in a minute",
    text: "Create a free account and choose your preferred language.",
    img: IMAGES.community,
  },
  {
    tag: "Learn",
    title: "Watch, read and complete lessons",
    text: "Short video lessons with clear reading notes, one step at a time.",
    img: IMAGES.documents,
  },
  {
    tag: "Assess",
    title: "Pass the final quiz",
    text: "Check what you've learned. Not there yet? Review and try again.",
    img: IMAGES.mine,
  },
  {
    tag: "Certify",
    title: "Earn a verifiable certificate",
    text: "Download a certificate with a unique verification code.",
    img: IMAGES.river,
  },
];

export default function HowItWorks() {
  const ref = useRef(null);
  const [i, setI] = useState(0);

  const go = (dir) => {
    const next = Math.min(Math.max(i + dir, 0), STEPS.length - 1);
    setI(next);
    const card = ref.current?.children[next];
    card?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  };

  return (
    <section id="how" className="bg-[#eef0ea] px-3 py-10 md:px-8 md:py-20">
      <div className="mx-auto max-w-7xl rounded-[28px] bg-white p-6 shadow-sm md:p-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <span className="inline-block rounded-md border border-neutral-200 px-2.5 py-1 text-xs text-neutral-700">
              How it works
            </span>
            <h2 className="tracking-tightest mt-5 text-4xl font-medium leading-[1.02] text-[#11110e] md:text-6xl">
              Designed to teach
              <br />
              at community scale
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-neutral-500">
            A structured path from first sign-up to a certificate you can show — built for phones, patchy
            connections and every literacy level.
          </p>
        </div>

        <div className="mt-12 grid items-stretch gap-8 md:grid-cols-[1fr_2.2fr] md:gap-10">
          <div className="flex justify-between gap-6 md:flex-col">
            <div>
              <div className="tracking-tightest text-6xl font-light md:text-7xl">
                0{i + 1}
                <span className="text-3xl text-neutral-400">/0{STEPS.length}</span>
              </div>
              <p className="mt-3 max-w-[16rem] text-sm text-neutral-500">{STEPS[i].text}</p>
            </div>
            <div className="flex items-end gap-3">
              <button
                onClick={() => go(-1)}
                aria-label="Previous"
                className="grid h-14 w-14 place-items-center rounded-full border border-emerald-700/30 bg-white text-[#0D3B29] transition hover:bg-[#EAF4EF]"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => go(1)}
                aria-label="Next"
                className="grid h-14 w-14 place-items-center rounded-full bg-[#0D3B29] text-[#CCFF00] transition hover:bg-[#11563B]"
              >
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div ref={ref} className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto">
            {STEPS.map((s) => (
              <div
                key={s.tag}
                className="relative h-[360px] w-[80%] shrink-0 snap-start overflow-hidden rounded-3xl md:h-[400px] md:w-[48%]"
              >
                <Image src={s.img} alt="" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10" />
                <span className="absolute left-4 top-4 rounded-md bg-white/90 px-2.5 py-1 text-xs text-[#11110e]">
                  {s.tag}
                </span>
                <div className="absolute bottom-0 p-6 text-white">
                  <h3 className="text-2xl font-medium leading-tight tracking-tight">{s.title}</h3>
                  <p className="mt-2 text-sm text-white/80">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
