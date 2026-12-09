import React, { useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "@/components/icons";
import { PILLARS } from "@/lib/civic";

const PILLAR_IMAGES = {
  critical_minerals: "/media/critical-minerals.jpeg",
  public_finance: "/media/mine.png",
  subnational_governance: "/media/community.png",
  climate_environment: "/media/river.png",
  access_to_information: "/media/documents.png",
};

const NAV_BTN =
  "grid h-11 w-11 place-items-center rounded-xs border border-line text-ink transition-colors hover:bg-forest hover:text-white";

export default function PillarsSection() {
  const track = useRef(null);
  const scroll = (dir) => track.current?.scrollBy({ left: dir * 320, behavior: "smooth" });

  return (
    <section id="pillars" className="bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 md:flex-row md:items-end md:justify-between md:px-8">
        <h2 className="section-heading text-ink">Five foundational pillars</h2>
        <div className="flex items-end gap-6">
          <p className="max-w-xs text-base text-steel">
            Each topic is a path of short courses, from first principles to practical action.
          </p>
          <div className="hidden gap-2 md:flex">
            <button
              type="button"
              aria-label="Previous pillars"
              onClick={() => scroll(-1)}
              className={NAV_BTN}
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button type="button" aria-label="Next pillars" onClick={() => scroll(1)} className={NAV_BTN}>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={track}
        className="mx-auto mt-12 flex max-w-7xl snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto scroll-smooth px-5 pb-2 [scrollbar-width:none] md:scroll-px-8 md:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {Object.entries(PILLARS).map(([key, p]) => (
          <Link
            key={key}
            href={`/courses?pillar=${key}`}
            className="group relative h-[420px] w-[280px] shrink-0 snap-start overflow-hidden rounded-xs md:w-[300px]"
          >
            <img
              loading="lazy"
              decoding="async"
              src={PILLAR_IMAGES[key]}
              alt=""
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/90 via-forest-deep/20 to-transparent" />
            <span className="absolute left-4 top-4 rounded-xs bg-black/35 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
              {p.short}
            </span>
            <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3">
              <h3 className="text-2xl font-medium leading-tight tracking-tight text-white">{p.label}</h3>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xs bg-white text-forest transition-transform group-hover:translate-x-1">
                <ArrowRight className="h-5 w-5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
