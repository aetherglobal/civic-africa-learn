import React from "react";

const STATS = [
  { v: "5", l: "Foundational governance pillars" },
  { v: "7", l: "Languages, with more on the way" },
  { v: "100%", l: "Free and openly licensed" },
];
const PARTNERS = [
  "Africa Center for Governance Studies",
  "NCOM",
  "GHEITI",
  "Unit Committees",
  "Zonal Councils",
  "District Assemblies",
  "Civil Society",
  "Community Radio",
];

export default function Impact() {
  return (
    <section id="impact" className="pb-24 pt-8">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-[1fr_2fr] md:gap-16 md:px-8">
        <p className="pt-2 text-[14px] uppercase tracking-[0.2em] text-[#0F3B27]/80">- About</p>
        <div>
          <h2 className="text-3xl font-medium leading-[1.1] tracking-tight text-black/40 md:text-5xl">
            Gold, lithium and tax money belong to everyone. Civic Ghana teaches you{" "}
            <span className="text-[#0F3B27]">how licences are granted, how budgets are built</span>{" "}
            <span>and</span> <span className="text-[#0F3B27]">where to ask questions.</span>
          </h2>
          {/* <div className="mt-12 grid grid-cols-3 gap-4">
            {STATS.map((s) => (
              <div key={s.l}>
                <div className="text-4xl font-medium tracking-tight text-[#d6ff4d] md:text-5xl">{s.v}</div>
                <div className="mt-2 text-xs text-[#a9c46a]/70 md:text-sm">{s.l}</div>
              </div>
            ))}
          </div> */}
        </div>
      </div>
      {/* <div className="overflow-hidden">
        <div className="animate-marquee flex w-max gap-4">
          {[...PARTNERS, ...PARTNERS].map((p, i) => (
            <div
              key={i}
              className="whitespace-nowrap rounded-2xl bg-[#f4f4ee] px-8 py-5 text-lg font-semibold text-[#11110e]"
            >
              {p}
            </div>
          ))}
        </div>
      </div> */}
    </section>
  );
}
