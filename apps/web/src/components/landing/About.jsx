import React from "react";

export default function About() {
  return (
    <section id="about" className="bg-[#F6F8F7] px-5 py-20 md:px-8 md:py-24">
      <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[1fr_2fr] md:gap-16">
        <p className="pt-2 text-sm font-medium uppercase tracking-[0.2em] text-[#0D3B29]">
          About Civic Ghana
        </p>
        <div>
          <h2 className="text-3xl font-semibold leading-tight tracking-tight text-[#111713] md:text-5xl">
            Gold, lithium and tax money belong to everyone.
          </h2>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-[#536176] md:text-2xl">
            Civic Ghana teaches you how licences are granted, how budgets are built and where to ask
            questions.
          </p>
        </div>
      </div>
    </section>
  );
}
