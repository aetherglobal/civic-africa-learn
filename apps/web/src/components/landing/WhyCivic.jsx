import React from "react";
import { BookOpen, Clock, HandHeart, Languages } from "@/components/icons";

const BENEFITS = [
  {
    value: "24",
    label: "Free courses",
    description: "Covering minerals, public finance and your right to information.",
    icon: BookOpen,
  },
  {
    value: "3",
    label: "Languages",
    description: "Learn in English, Twi or French, with more planned.",
    icon: Languages,
  },
  {
    value: "2–4h",
    label: "Per course",
    description: "Split into short lessons you can finish a few minutes at a time.",
    icon: Clock,
  },
  {
    value: "GH₵0",
    label: "Cost to learn",
    description: "No fees, no subscriptions. Certificates are free too.",
    icon: HandHeart,
    featured: true,
  },
];

export default function WhyCivic() {
  return (
    <section id="why-civic" className="bg-white px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-7xl">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-[#0D3B29]">Why Civic Ghana</p>
        <h2 className="mt-5 text-4xl font-medium leading-[1.02] tracking-tight text-[#111713] md:text-6xl">
          Learning built to fit your life
        </h2>
        <p className="mt-6 max-w-4xl text-lg leading-relaxed text-[#536176] md:text-2xl">
          Every course is free, short and available in the language you are most comfortable with, so cost,
          time and language never stand in your way.
        </p>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {BENEFITS.map(({ value, label, description, icon: Icon, featured }) => (
            <article
              key={label}
              className={`flex min-h-[360px] flex-col rounded-[28px] border p-8 shadow-sm ${
                featured
                  ? "border-[#0D3B29] bg-[#0D3B29] text-white"
                  : "border-[#E2E8E5] bg-white text-[#111713]"
              }`}
            >
              <span
                className={`grid h-16 w-16 place-items-center rounded-2xl ${
                  featured ? "bg-white/10 text-[#CCFF00]" : "bg-[#F4F7F5] text-[#0D3B29]"
                }`}
                aria-hidden="true"
              >
                <Icon className="h-7 w-7" />
              </span>
              <div className="mt-10">
                <p
                  className={`text-5xl font-semibold tracking-tight md:text-6xl ${featured ? "text-[#CCFF00]" : "text-[#0D3B29]"}`}
                >
                  {value}
                </p>
                <h3 className="mt-2 text-xl font-medium">{label}</h3>
                <p
                  className={`mt-3 text-base leading-relaxed ${featured ? "text-white/75" : "text-[#536176]"}`}
                >
                  {description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
