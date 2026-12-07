import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "@/components/icons";
import { Image } from "@/components/ui/image";
import { PILLARS, PILLAR_IMAGES } from "@/lib/civic";

export default function PillarsSection() {
  const keys = Object.keys(PILLARS);
  return (
    <section id="pillars" className="bg-white px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-7xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-500">• Learning themes</p>
        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 className="tracking-tightest max-w-2xl text-4xl font-medium leading-[1.02] md:text-6xl">
            Five foundational pillars
          </h2>
          <p className="max-w-sm text-sm text-neutral-500">
            Our curriculum covers the most critical governance areas affecting African communities — designed
            for real-world impact.
          </p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-6">
          {keys.map((k, idx) => {
            const p = PILLARS[k];
            const span = idx < 2 ? "md:col-span-3" : "md:col-span-2";
            return (
              <Link
                key={k}
                href={`/courses?pillar=${k}`}
                className={`${span} group relative flex min-h-[320px] overflow-hidden rounded-[28px]`}
              >
                <Image
                  src={PILLAR_IMAGES[k]}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
                <span className="absolute left-5 top-5 rounded-md bg-white/90 px-2.5 py-1 text-xs">
                  0{idx + 1}
                </span>
                <span className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full bg-[#ccff00] opacity-0 transition group-hover:opacity-100">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
                <div className="relative mt-auto p-6 text-white">
                  <h3 className="text-xl font-medium tracking-tight md:text-2xl">{p.label}</h3>
                  <p className="mt-2 line-clamp-3 text-sm text-white/75">{p.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
