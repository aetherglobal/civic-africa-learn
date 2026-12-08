import React from "react";

export default function About() {
  return (
    <section id="about" className="bg-[#F6F8F7] px-5 py-20 md:px-8 md:py-24">
      <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[1fr_2fr] md:gap-16">
        <p className="pt-2 text-sm font-medium uppercase tracking-[0.2em] text-[#0D3B29]">
          About Civic Ghana
        </p>
        <div>
          <h2 className="text-3xl font-medium leading-tight tracking-tight text-[#111713] md:text-5xl">
            Civic Ghana makes public governance clear and practical. We offer free courses on{" "}
            <span className="text-[#00642E]"> mineral governance, public finance,</span>and{" "}
            <span className="text-[#00642E]">local accountability</span> so every citizen can follow decisions
            that shape daily life.
          </h2>
        </div>
      </div>
    </section>
  );
}
