import React from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { Image } from "@/components/ui/image";

export default function CtaFooter() {
  return (
    <>
      {/* Footer */}
      <footer className="mt-16 bg-white text-ink">
        {/* CTA band */}
        <div className="mb-16 px-5 md:px-8">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-forest px-6 py-12 text-white md:px-14 md:py-16">
            <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <h2
                  id="course-cta-heading"
                  className="max-w-2xl text-4xl font-semibold leading-[1.04] tracking-tight md:text-6xl"
                >
                  Pick a course. Start today.
                </h2>
                <p className="mt-3 text-base leading-7 text-white/75 md:text-lg">
                  Free courses on budgets, procurement and public services, built for citizens in Ghana and
                  across Africa.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row md:shrink-0">
                <Link
                  href="/courses"
                  className="inline-flex shrink-0 items-center gap-5 rounded-xs bg-volt px-8 py-5 text-lg font-semibold text-ink transition hover:bg-volt-hover"
                >
                  Explore courses <ArrowRight className="h-6 w-6" />
                </Link>
                <Link
                  href="/courses"
                  className="inline-flex items-center justify-center rounded-xs border border-white/30 px-7 py-3.5 text-base font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Browse courses
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Main footer */}
        <div className="mx-auto max-w-7xl border-t border-line-soft px-5 pt-16 md:px-8 md:pt-20">
          <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-14">
            {/* Brand + newsletter */}
            <div>
              <Link href="/" className="inline-flex items-center" aria-label="Africa Civic Commons home">
                <Image
                  src="/media/logo-wide.png"
                  alt="Africa Civic Commons"
                  fittingType="fit"
                  originWidth={1024}
                  originHeight={495}
                  className="h-16 w-40 brightness-0"
                />
              </Link>
              <p className="mt-5 max-w-sm text-base leading-7 text-steel">
                Free civic learning about public resources, for Ghana and Africa.
              </p>

              <form action="/api/newsletter" method="post" className="mt-8 max-w-sm">
                <label
                  htmlFor="footer-email"
                  className="text-xs font-bold uppercase tracking-[0.16em] text-steel-muted"
                >
                  Stay informed
                </label>
                <div className="mt-3 flex gap-2">
                  <input
                    id="footer-email"
                    type="email"
                    name="email"
                    required
                    placeholder="you@example.com"
                    className="min-w-0 flex-1 rounded-xs border border-line-soft bg-surface px-5 py-3 text-sm text-ink placeholder:text-steel-faint focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-xs bg-forest px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                  >
                    Subscribe
                  </button>
                </div>
                <p className="mt-2 text-xs text-steel-muted">New courses and civic explainers. No spam.</p>
              </form>
            </div>

            {/* Learn */}
            <nav aria-label="Learn">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-steel-muted">Learn</h2>
              <ul className="mt-5 space-y-3 text-base">
                <li>
                  <Link href="/courses" className="transition-colors hover:text-forest">
                    All courses
                  </Link>
                </li>
                <li>
                  <a href="#how" className="transition-colors hover:text-forest">
                    How it works
                  </a>
                </li>
                <li>
                  <Link href="/register" className="transition-colors hover:text-forest">
                    Create account
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="transition-colors hover:text-forest">
                    Sign in
                  </Link>
                </li>
              </ul>
            </nav>

            {/* Civic Ghana */}
            <nav aria-label="Civic Ghana">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-steel-muted">Civic Ghana</h2>
              <ul className="mt-5 space-y-3 text-base">
                <li>
                  <a href="#impact" className="transition-colors hover:text-forest">
                    About
                  </a>
                </li>
                <li>
                  <Link href="/resources" className="transition-colors hover:text-forest">
                    Resources
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="transition-colors hover:text-forest">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="transition-colors hover:text-forest">
                    Contact
                  </Link>
                </li>
              </ul>
            </nav>

            {/* Connect */}
            <nav aria-label="Connect">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-steel-muted">Connect</h2>
              <ul className="mt-5 space-y-3 text-base">
                <li>
                  <a href="mailto:hello@africacivic.org" className="transition-colors hover:text-forest">
                    hello@africacivic.org
                  </a>
                </li>
                <li>
                  <a
                    href="https://x.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-forest"
                  >
                    X (Twitter)
                  </a>
                </li>
                <li>
                  <a
                    href="https://linkedin.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-forest"
                  >
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a
                    href="https://youtube.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-forest"
                  >
                    YouTube
                  </a>
                </li>
              </ul>
            </nav>
          </div>

          {/* Bottom bar */}
          <div className="mt-14 flex flex-col gap-4 border-t border-line-soft py-6 text-sm text-steel-muted md:mt-16 md:flex-row md:items-center md:justify-between">
            <p>© {new Date().getFullYear()} Africa Civic Commons. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link href="/privacy" className="transition-colors hover:text-forest">
                Privacy
              </Link>
              <Link href="/terms" className="transition-colors hover:text-forest">
                Terms
              </Link>
              <a
                href="#top"
                className="inline-flex items-center gap-1.5 font-medium text-ink transition-colors hover:text-forest"
              >
                Back to top
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
                </svg>
              </a>
            </div>
          </div>
        </div>
        <div className="h-8 md:h-10" />
      </footer>
    </>
  );
}
