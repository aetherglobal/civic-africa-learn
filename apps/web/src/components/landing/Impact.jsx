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
    <section id="impact" className="bg-[#11110e] pb-24 pt-8 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-[1fr_2fr] md:gap-16 md:px-8">
        <p className="pt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#ccff00]/80">
          • Partnerships
        </p>
        <div>
          <h2 className="text-3xl font-medium leading-[1.1] tracking-tight text-[#d6ff4d] md:text-5xl">
            Civic knowledge is a public good, built with communities.
          </h2>
          <p className="mt-6 max-w-xl leading-relaxed text-[#a9c46a]/80">
            Stewarded by the Africa Center for Governance Studies, our content is co-created with civil
            society and made for communities with limited literacy or disabilities — audiovisual first, local
            languages next.
          </p>
          <div className="mt-12 grid grid-cols-3 gap-4">
            {STATS.map((s) => (
              <div key={s.l}>
                <div className="text-4xl font-medium tracking-tight text-[#d6ff4d] md:text-5xl">{s.v}</div>
                <div className="mt-2 text-xs text-[#a9c46a]/70 md:text-sm">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="overflow-hidden">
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
      </div>
    </section>
  );
}
