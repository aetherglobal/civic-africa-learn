import Link from "next/link";
import { ArrowRight, Clock, Diamond, FileSearch, Landmark } from "@/components/icons";
import { Image } from "@/components/ui/image";
import { IMAGES } from "@/lib/civic";

const HERO_FEATURES = [
  { label: "Mineral Governance", icon: Diamond },
  { label: "Public Finance", icon: Landmark },
  { label: "Civic Accountability", icon: FileSearch },
  { label: "Free & Self-Paced", icon: Clock },
];

export default function Hero() {
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[#08170F] text-white">
      <Image
        src={IMAGES.hero}
        alt=""
        className="absolute inset-0 h-full w-full scale-105 object-cover object-center"
      />
      <div className="absolute inset-0 bg-[#07140E]/45" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#07140E]/35 via-[#07140E]/40 to-[#07140E]/90" />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 pb-7 pt-28 md:px-8 md:pt-32">
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center py-12 text-center">
          <div className="mb-8 inline-flex flex-wrap items-center justify-center gap-3 rounded-full border border-white/20 bg-black/25 px-4 py-2 text-xs text-white/90 backdrop-blur-sm sm:text-sm">
            <span>Free, self-paced civic learning across Ghana and Africa</span>
            <Link
              href="/courses"
              className="inline-flex items-center gap-1 rounded-full bg-[#CCFF00] px-3 py-1 font-medium text-[#111713] transition hover:bg-[#D9FF46]"
            >
              Open <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <h1 className="max-w-5xl text-4xl font-semibold leading-[1.04] tracking-tight sm:text-5xl md:text-7xl lg:text-8xl">
            Understand the resources shaping our future.
          </h1>
          <p className="mx-auto mt-6 max-w-4xl text-base leading-relaxed text-white/80 sm:text-lg md:text-xl">
            Learn how mineral wealth, public budgets and local institutions are managed—and how citizens can
            take part in civic life with clarity and confidence.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/courses"
              className="group inline-flex items-center gap-3 rounded-full bg-[#CCFF00] px-6 py-3 font-semibold text-[#111713] transition hover:bg-[#D9FF46]"
            >
              Explore courses
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[#0D3B29] text-white">
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
            <a
              href="#how"
              className="rounded-full border border-emerald-300/60 px-6 py-3 font-medium text-white transition hover:bg-emerald-950/50"
            >
              How it works
            </a>
          </div>
        </main>

        <div className="mx-auto w-full max-w-6xl border-t border-white/30 pt-5 text-center">
          <p className="text-xs text-white/70 sm:text-sm">
            Open public-interest courses focused on the issues shaping everyday life
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-xs font-medium text-white/90 sm:text-sm md:gap-x-10">
            {HERO_FEATURES.map(({ label, icon: Icon }) => (
              <span key={label} className="inline-flex items-center gap-2">
                <Icon className="h-4 w-4 text-emerald-300" />
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
