import React from "react";
import { Globe, Landmark, Languages } from "@/components/icons";

const LAYERS = [
  {
    icon: Globe,
    tint: "bg-[#E2F4D8]",
    k: "Jurisdiction-Neutral",
    t: "Universal Layer",
    d: "General courses on critical minerals, revenue flow, meaningful consultation, and access to information — open for any partner to contribute and adopt.",
  },
  {
    icon: Landmark,
    tint: "bg-[#E6EDF6]",
    k: "Jurisdiction-Specific",
    t: "Country Layer",
    d: "Adapted frameworks for each country — Ghana references Act 703, LI 2431, DACF, and GHEITI. Nigeria adds its own statutes in a consistent structure.",
  },
  {
    icon: Languages,
    tint: "bg-[#FAF6F1]",
    k: "Language & Format Adapted",
    t: "Localisation Layer",
    d: "Content in Twi, Ewe, Dagbani, Yoruba, Igbo and Hausa — with audiovisual formats for semi-literate and non-literate users.",
  },
];

export default function ThreeLayers() {
  return (
    <section className="bg-[#f5f5f2] px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-7xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-500">
          • Platform architecture
        </p>
        <h2 className="tracking-tightest mt-4 max-w-3xl text-4xl font-medium leading-[1.02] md:text-6xl">
          Globally accessible, locally relevant.
        </h2>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {LAYERS.map((l) => (
            <div key={l.t} className={`${l.tint} flex min-h-[320px] flex-col rounded-[28px] p-8 shadow-sm`}>
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white">
                <l.icon className="h-5 w-5" />
              </div>
              <p className="mt-auto font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-500">
                {l.k}
              </p>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight">{l.t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-neutral-700">{l.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
