import React from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";

export default function CtaFooter() {
  return (
    <footer className="bg-[#11110e] text-white">
      <div className="mx-auto max-w-7xl px-5 py-20 text-center md:px-8 md:py-28">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#ccff00]">
          Start learning today
        </p>
        <h2 className="tracking-tightest mx-auto mt-5 max-w-4xl text-4xl font-bold leading-[1] md:text-7xl">
          All courses are free, open-licensed and accessible to everyone.
        </h2>
        <Link
          href="/register"
          className="mt-10 inline-flex items-center gap-2 rounded-full bg-[#ccff00] px-8 py-4 font-semibold text-[#11110e] transition hover:brightness-95"
        >
          Create your free account <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-5 py-8 text-sm text-white/50 md:flex-row md:px-8">
          <span>© Africa Civic Commons</span>
          <span>
            Designed by{" "}
            <a
              href="https://odosgallery.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#ccff00]"
            >
              Odosgallery
            </a>
            .
          </span>
        </div>
      </div>
    </footer>
  );
}
