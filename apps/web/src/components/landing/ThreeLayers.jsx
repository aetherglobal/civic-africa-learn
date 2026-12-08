import React from "react";

const LAYERS = [
  {
    title: "Shared course framework",
    description:
      "Core learning on minerals, public revenue, consultation and access to information can be reused across communities.",
  },
  {
    title: "Country-specific knowledge",
    description:
      "Laws, institutions and examples are adapted to each country. In Ghana, that includes the Minerals and Mining Act and district revenue systems.",
  },
  {
    title: "Local language and format",
    description:
      "Lessons can be shaped around local languages and the formats people use to learn, from short readings to audiovisual content.",
  },
];

export default function ThreeLayers() {
  return (
    <section className="bg-surface px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-[0.9fr_1.1fr] md:gap-20">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-forest">Platform architecture</p>
          <h2 className="section-heading mt-5 text-ink">Built to work across borders</h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-steel">
            The learning structure stays familiar. The laws, examples, language and formats can change to fit
            the people using it.
          </p>
        </div>

        <div className="divide-y divide-line border-y border-line">
          {LAYERS.map((layer) => (
            <article
              key={layer.title}
              className="grid gap-3 py-7 sm:grid-cols-[0.8fr_1.2fr] sm:gap-8 md:py-8"
            >
              <h3 className="text-xl font-medium tracking-tight text-forest">{layer.title}</h3>
              <p className="text-base leading-7 text-steel">{layer.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
