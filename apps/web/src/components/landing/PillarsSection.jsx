import React from "react";
import Link from "next/link";
import { ArrowRight, Coins, Diamond, FileSearch, Hierarchy, Leaf } from "@/components/icons";
import { PILLARS } from "@/lib/civic";

const PILLAR_ICONS = {
  critical_minerals: Diamond,
  public_finance: Coins,
  subnational_governance: Hierarchy,
  climate_environment: Leaf,
  access_to_information: FileSearch,
};

export default function PillarsSection() {
  const keys = Object.keys(PILLARS);
  return (
    <section id="pillars" className="bg-[#F6F8F7] px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-7xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-500">• Learning themes</p>
        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 className="tracking-tightest max-w-2xl text-4xl font-medium leading-[1.02] md:text-6xl">
            Five areas of public life
          </h2>
          <p className="text-md max-w-sm text-neutral-500">
            Each topic is a path of short courses, from first principles to practical action.
          </p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {keys.map((k) => {
            const p = PILLARS[k];
            const Icon = PILLAR_ICONS[k];
            return (
              <Link
                key={k}
                href={`/courses?pillar=${k}`}
                className="group flex min-h-[400px] flex-col rounded-[28px] border border-[#E2E8E5] bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <span
                  className="grid h-16 w-16 place-items-center rounded-2xl bg-[#0D3B29] text-[#CCFF00]"
                  aria-hidden="true"
                >
                  <Icon className="h-7 w-7" />
                </span>
                <div className="mt-10">
                  <h3 className="text-3xl font-semibold tracking-tight text-[#111713]">{p.short}</h3>
                  <p className="mt-3 text-base leading-relaxed text-[#536176]">{p.description}</p>
                </div>
                <div className="mt-auto flex items-center justify-between border-t border-[#E2E8E5] pt-5 text-base font-medium text-[#111713]">
                  <span>Explore topic</span>
                  <ArrowRight className="h-5 w-5 text-[#0D3B29] transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
