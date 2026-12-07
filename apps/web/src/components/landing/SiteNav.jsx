import React from "react";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { Image } from "@/components/ui/image";

export default function SiteNav() {
  const { isAuthenticated } = useAuth();
  return (
    <header className="absolute inset-x-0 top-0 z-30">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 md:px-8">
        <Link href="/" className="flex items-center" aria-label="Africa Civic Commons">
          <Image
            src="/media/logo-wide.png"
            alt="Africa Civic Commons"
            fittingType="fit"
            originWidth={1024}
            originHeight={495}
            className="block h-16 w-32 md:h-20 md:w-40"
          />
        </Link>
        <nav className="hidden items-center gap-8 text-[11px] font-bold uppercase tracking-[0.16em] text-white/80 md:flex">
          <Link href="/courses" className="transition-colors hover:text-[#ccff00]">
            Courses
          </Link>
          <a href="#about" className="transition-colors hover:text-[#ccff00]">
            About
          </a>
          <a href="#how" className="transition-colors hover:text-[#ccff00]">
            How it works
          </a>
        </nav>
        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="whitespace-nowrap rounded-full bg-[#CCFF00] px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#11110e] transition-colors hover:bg-[#D9FF46]"
            >
              My dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/90 hover:text-[#ccff00] sm:block"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="whitespace-nowrap rounded-full bg-[#CCFF00] px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#11110e] transition-colors hover:bg-[#D9FF46]"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
