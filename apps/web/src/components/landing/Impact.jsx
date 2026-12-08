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
  "Community Radio",
  "Unit Committees",
  "Zonal Councils",
  "District Assemblies",
  "Civil Society",
];

export default function Impact() {
  return (
    <section id="impact" className="flex flex-col gap-20 bg-white md:gap-32">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 md:px-8 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div>
          <h2 className="section-heading text-ink">
            Civic knowledge is a public good, <span className="text-leaf">built with communities.</span>
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-steel">
            Stewarded by the Africa Center for Governance Studies, our content is co-created with civil
            society and made for communities with limited literacy or disabilities — audiovisual first, local
            languages next.
          </p>
        </div>

        <div>
          <dl className="grid grid-cols-3 gap-4 py-10 text-center">
            {STATS.map((s) => (
              <div key={s.l} className="flex flex-col-reverse items-center justify-end gap-4">
                <dt className="text-xs text-quiet md:text-sm">{s.l}</dt>
                <dd className="text-4xl font-normal tabular-nums tracking-tight text-ink sm:text-5xl md:text-7xl">
                  {s.v}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mx-3 rounded-xs bg-surface px-5 py-16 md:mx-4 md:px-8 md:py-20">
        <div className="mx-auto max-w-7xl">
          <p className="text-center text-sm text-quiet">Co-created with</p>
          <ul className="mt-6 grid grid-cols-2 border-l border-t border-line md:grid-cols-4">
            {PARTNERS.map((p) => (
              <li
                key={p}
                className="flex min-h-24 items-center justify-center border-b border-r border-line px-4 py-6 text-center text-base font-medium text-ink md:text-lg"
              >
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
