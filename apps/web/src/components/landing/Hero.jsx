import Link from "next/link";
import { ArrowRight, Play } from "@/components/icons";
import { Image } from "@/components/ui/image";
import { IMAGES } from "@/lib/civic";

export default function Hero() {
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#11110e]">
      <Image
        src={IMAGES.hero}
        alt=""
        className="absolute inset-0 h-full w-full scale-105 object-cover opacity-70 blur-[2px]"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#11110e]/30 via-[#11110e]/60 to-[#11110e]" />
      <div className="absolute -left-40 top-1/4 h-[40rem] w-[40rem] rounded-full bg-[#ccff00]/25 blur-[140px]" />

      <div className="relative z-10 mx-auto max-w-5xl px-5 pb-20 pt-28 text-center md:px-8">
        <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.2em] text-[#ccff00]">
          Open-access · Pan-African · Free forever
        </p>
        <h1 className="tracking-tightest text-5xl font-bold leading-[0.98] text-white sm:text-6xl md:text-7xl lg:text-[5.5rem]">
          Governance literacy for every African.
        </h1>
        <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-white/70 md:text-lg">
          Learn how mineral wealth, public money and local government really work — step by step, with video
          lessons, and earn a certificate.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/register"
            className="group inline-flex items-center gap-2 rounded-md bg-[#ccff00] px-7 py-4 font-semibold text-[#11110e] transition hover:brightness-95"
          >
            Start learning free
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <a
            href="#pillars"
            className="inline-flex items-center gap-2 rounded-md border border-white/30 px-7 py-4 text-white transition hover:bg-white/10"
          >
            <Play className="h-4 w-4" /> Explore the pillars
          </a>
        </div>
      </div>
    </section>
  );
}
